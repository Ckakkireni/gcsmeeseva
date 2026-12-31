import { Client, Databases, ID, Permission, Query, Role, Storage, Teams, Users } from "node-appwrite";
import { InputFile } from "node-appwrite/file";
import { verifyHcaptcha } from "./hcaptcha.js";
import { resolveUploadLimitsFromEnv } from "../../../../shared/validation/envLimits.js";
import { SECURITY_LIMITS } from "../../../../shared/validation/securityLimits.js";
import {
  createUploadToken,
  verifyUploadToken,
  DEFAULT_CHUNK_BYTES,
} from "../../../../shared/appwrite/uploadAuthorization.js";
import {
  processSubmissionNotification,
} from "../../../../shared/appwrite/serverNotificationService.js";

const UPLOAD_WINDOW_MS = 30 * 60 * 1000;

function clampMetadataArray(raw, maxItems, mapItem) {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, maxItems).map(mapItem);
}

function sanitizePrepareMetadata(body) {
  const serviceName = String(body.serviceName || "").trim().slice(0, 128) || "Secure submission";
  const attachmentSummary = clampMetadataArray(body.attachmentSummary, 50, (x) => ({
    docKey: String(x?.docKey ?? "").slice(0, 64),
    originalName: String(x?.originalName ?? "").slice(0, 256),
  })).filter((x) => x.docKey && x.originalName);
  const formFieldsMeta = clampMetadataArray(body.formFieldsMeta, 200, (x) => ({
    name: String(x?.name ?? "").slice(0, 64),
    label: String(x?.label ?? x?.name ?? "").slice(0, 128),
    filled: Boolean(x?.filled),
  })).filter((x) => x.name);
  return {
    serviceName,
    attachmentSummary: JSON.stringify(attachmentSummary).slice(0, 8000),
    formFieldsMeta: JSON.stringify(formFieldsMeta).slice(0, 16000),
  };
}

export function requireEnv(name) {
  const v = process.env[name];
  if (!v?.trim()) throw new Error(`Missing server configuration: ${name}`);
  return v.trim();
}

export function adminClient() {
  const client = new Client()
    .setEndpoint(requireEnv("APPWRITE_ENDPOINT"))
    .setProject(requireEnv("APPWRITE_PROJECT_ID"))
    .setKey(requireEnv("APPWRITE_API_KEY"));
  return client;
}

async function sha256Hex(buffer) {
  const digest = await crypto.subtle.digest("SHA-256", buffer);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function chunkBytesLimit() {
  return Number(process.env.MAX_UPLOAD_CHUNK_BYTES) || DEFAULT_CHUNK_BYTES;
}

function parsePartIds(doc) {
  try {
    return JSON.parse(doc.partFileIds || "[]");
  } catch {
    return [];
  }
}

async function storageUsedBytes(databases, dbId, collectionId) {
  const limits = resolveUploadLimitsFromEnv(process.env);
  let total = 0;
  let cursor;
  do {
    const queries = [Query.limit(100), Query.select(["encryptedFileSize", "status", "expectedEncryptedSize"])];
    if (cursor) queries.push(Query.cursorAfter(cursor));
    const page = await databases.listDocuments(dbId, collectionId, queries);
    for (const doc of page.documents) {
      if (["AVAILABLE", "DOWNLOADED", "VERIFIED", "UPLOADING", "UPLOAD_PENDING"].includes(doc.status)) {
        total += Number(doc.encryptedFileSize) || Number(doc.expectedEncryptedSize) || 0;
      }
    }
    cursor = page.documents.length ? page.documents[page.documents.length - 1].$id : null;
  } while (cursor);
  if (total > limits.storageHardLimitBytes) {
    throw new Error("Secure storage is temporarily full. Please try again later.");
  }
  return total;
}

export async function assertAdmin(userId) {
  if (!userId) throw new Error("Unauthorized");
  const teamId = requireEnv("APPWRITE_ADMIN_TEAM_ID");
  const teams = new Teams(adminClient());
  const memberships = await teams.listMemberships(teamId, [Query.equal("userId", userId)]);
  if (!memberships.total) throw new Error("Unauthorized");
  const users = new Users(adminClient());
  await users.get(userId);
}

function randomSubmissionId() {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function notificationDefaults() {
  return {
    notificationStatus: "PENDING",
    notificationMessageId: "",
    notificationAttempts: 0,
    notificationLastAttemptAt: null,
    notificationNextRetryAt: null,
    notificationSentAt: null,
    notificationErrorCode: "",
  };
}

export async function handlePrepare(body) {
  const captcha = await verifyHcaptcha(body.captchaToken, process.env.HCAPTCHA_SECRET);
  if (!captcha.ok) return { status: 400, body: { error: captcha.error } };

  const expectedSize = Number(body.encryptedFileSize);
  const limits = resolveUploadLimitsFromEnv(process.env);
  if (!Number.isFinite(expectedSize) || expectedSize <= 0) {
    return { status: 400, body: { error: "Invalid encrypted size" } };
  }
  if (expectedSize > limits.maxEncryptedPgpBytes) {
    return { status: 400, body: { error: "Encrypted submission exceeds maximum size" } };
  }

  const dbId = requireEnv("APPWRITE_DATABASE_ID");
  const collectionId = requireEnv("APPWRITE_SUBMISSIONS_COLLECTION_ID");
  const teamId = requireEnv("APPWRITE_ADMIN_TEAM_ID");
  const uploadSecret = requireEnv("UPLOAD_AUTHORIZATION_SECRET");

  const databases = new Databases(adminClient());
  await storageUsedBytes(databases, dbId, collectionId);

  const now = Date.now();
  const submissionId = randomSubmissionId();
  const storageFileId = ID.unique();
  const uploadExpiresAtMs = now + UPLOAD_WINDOW_MS;
  const uploadExpiresAt = new Date(uploadExpiresAtMs).toISOString();
  const retentionDays = limits.retentionDays || SECURITY_LIMITS.retentionDays;
  const expiresAt = new Date(now + retentionDays * 86400000).toISOString();

  const fingerprint = String(body.keyFingerprint || "").toUpperCase().replace(/\s/g, "");
  if (!/^[A-F0-9]{40}$/.test(fingerprint)) {
    return { status: 400, body: { error: "Invalid public key fingerprint" } };
  }

  const uploadToken = await createUploadToken({
    submissionId,
    storageFileId,
    expiresAtMs: uploadExpiresAtMs,
    maxBytes: expectedSize,
    secret: uploadSecret,
  });

  const chunkSize = chunkBytesLimit();
  const adminMeta = sanitizePrepareMetadata(body);

  await databases.createDocument(
    dbId,
    collectionId,
    submissionId,
    {
      submissionId,
      storageFileId,
      createdAt: new Date(now).toISOString(),
      expiresAt,
      uploadExpiresAt,
      expectedEncryptedSize: expectedSize,
      encryptedFileSize: 0,
      uploadedBytes: 0,
      partFileIds: "[]",
      ciphertextHash: "",
      schemaVersion: Number(body.schemaVersion) || SECURITY_LIMITS.manifestVersion,
      keyFingerprint: fingerprint,
      status: "UPLOAD_PENDING",
      downloadedAt: null,
      verifiedAt: null,
      ...adminMeta,
      ...notificationDefaults(),
    },
    [Permission.read(Role.team(teamId)), Permission.update(Role.team(teamId)), Permission.delete(Role.team(teamId))],
  );

  return {
    status: 200,
    body: {
      submissionId,
      storageFileId,
      uploadToken,
      chunkSize,
      uploadExpiresAt,
      retentionDays,
    },
  };
}

export async function handleUploadChunk(body) {
  const uploadSecret = requireEnv("UPLOAD_AUTHORIZATION_SECRET");
  const auth = await verifyUploadToken(body.uploadToken, uploadSecret);
  if (!auth.ok) return { status: 401, body: { error: auth.error } };

  const chunkIndex = Number(body.chunkIndex);
  const chunkBase64 = String(body.chunkBase64 || "");
  if (!Number.isInteger(chunkIndex) || chunkIndex < 0 || !chunkBase64) {
    return { status: 400, body: { error: "Invalid chunk" } };
  }

  let chunkBytes;
  try {
    chunkBytes = Uint8Array.from(atob(chunkBase64), (c) => c.charCodeAt(0));
  } catch {
    return { status: 400, body: { error: "Invalid chunk encoding" } };
  }

  const maxChunk = chunkBytesLimit();
  if (chunkBytes.byteLength === 0 || chunkBytes.byteLength > maxChunk) {
    return { status: 400, body: { error: "Chunk size out of range" } };
  }

  const dbId = requireEnv("APPWRITE_DATABASE_ID");
  const collectionId = requireEnv("APPWRITE_SUBMISSIONS_COLLECTION_ID");
  const bucketId = requireEnv("APPWRITE_STORAGE_BUCKET_ID");
  const teamId = requireEnv("APPWRITE_ADMIN_TEAM_ID");

  const databases = new Databases(adminClient());
  const storage = new Storage(adminClient());

  let doc;
  try {
    doc = await databases.getDocument(dbId, collectionId, auth.submissionId);
  } catch {
    return { status: 404, body: { error: "Submission not found" } };
  }

  if (doc.storageFileId !== auth.storageFileId) {
    return { status: 400, body: { error: "Submission mismatch" } };
  }
  if (!["UPLOAD_PENDING", "UPLOADING"].includes(doc.status)) {
    return { status: 409, body: { error: "Upload not active" } };
  }
  if (doc.uploadExpiresAt && Date.now() > Date.parse(doc.uploadExpiresAt)) {
    return { status: 410, body: { error: "Upload authorization expired" } };
  }

  const uploadedBytes = Number(doc.uploadedBytes) || 0;
  const expectedSize = Number(doc.expectedEncryptedSize) || auth.maxBytes;
  if (uploadedBytes + chunkBytes.byteLength > expectedSize) {
    return { status: 400, body: { error: "Upload exceeds authorized size" } };
  }

  const partIds = parsePartIds(doc);
  if (partIds[chunkIndex]) {
    return { status: 200, body: { chunkIndex, uploadedBytes, duplicate: true } };
  }

  const partId = ID.unique();
  const partFile = InputFile.fromBuffer(chunkBytes, `part-${chunkIndex}.bin`);
  await storage.createFile(bucketId, partId, partFile, [Permission.read(Role.team(teamId))]);

  partIds[chunkIndex] = partId;
  const newUploaded = uploadedBytes + chunkBytes.byteLength;

  await databases.updateDocument(dbId, collectionId, doc.$id, {
    status: "UPLOADING",
    uploadedBytes: newUploaded,
    partFileIds: JSON.stringify(partIds),
  });

  return { status: 200, body: { chunkIndex, uploadedBytes: newUploaded } };
}

async function concatParts(storage, bucketId, partIds) {
  const chunks = [];
  for (let i = 0; i < partIds.length; i += 1) {
    const id = partIds[i];
    if (!id) throw new Error("Missing chunk");
    const buf = await storage.getFileDownload(bucketId, id);
    chunks.push(buf instanceof ArrayBuffer ? new Uint8Array(buf) : new Uint8Array(await buf.arrayBuffer()));
  }
  const total = chunks.reduce((s, c) => s + c.byteLength, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const c of chunks) {
    out.set(c, offset);
    offset += c.byteLength;
  }
  return out;
}

export async function handleFinalize(body, log, error) {
  const uploadSecret = requireEnv("UPLOAD_AUTHORIZATION_SECRET");
  const auth = await verifyUploadToken(body.uploadToken, uploadSecret);
  if (!auth.ok) return { status: 401, body: { error: auth.error } };

  const claimedHash = String(body.ciphertextHash || "").toLowerCase();
  const claimedSize = Number(body.encryptedFileSize);
  if (!claimedHash || !Number.isFinite(claimedSize)) {
    return { status: 400, body: { error: "Invalid finalize request" } };
  }

  const dbId = requireEnv("APPWRITE_DATABASE_ID");
  const collectionId = requireEnv("APPWRITE_SUBMISSIONS_COLLECTION_ID");
  const bucketId = requireEnv("APPWRITE_STORAGE_BUCKET_ID");
  const teamId = requireEnv("APPWRITE_ADMIN_TEAM_ID");
  const limits = resolveUploadLimitsFromEnv(process.env);

  const databases = new Databases(adminClient());
  const storage = new Storage(adminClient());

  let doc;
  try {
    doc = await databases.getDocument(dbId, collectionId, auth.submissionId);
  } catch {
    return { status: 404, body: { error: "Submission not found" } };
  }

  if (doc.storageFileId !== auth.storageFileId || claimedSize !== Number(doc.expectedEncryptedSize)) {
    return { status: 400, body: { error: "Finalize mismatch" } };
  }
  if (!["UPLOAD_PENDING", "UPLOADING"].includes(doc.status)) {
    return { status: 409, body: { error: "Submission already finalized" } };
  }
  if (Number(doc.uploadedBytes) !== claimedSize) {
    return { status: 400, body: { error: "Incomplete upload" } };
  }

  const partIds = parsePartIds(doc);
  if (!partIds.length || partIds.some((id) => !id)) {
    return { status: 400, body: { error: "Incomplete chunk sequence" } };
  }

  let ciphertext;
  try {
    ciphertext = await concatParts(storage, bucketId, partIds);
  } catch {
    return { status: 400, body: { error: "Failed to assemble upload" } };
  }

  if (ciphertext.byteLength > limits.maxEncryptedPgpBytes) {
    return { status: 400, body: { error: "Encrypted file exceeds maximum size" } };
  }

  const hash = await sha256Hex(ciphertext);
  if (hash !== claimedHash || ciphertext.byteLength !== claimedSize) {
    return { status: 400, body: { error: "Integrity verification failed" } };
  }

  const finalFile = InputFile.fromBuffer(ciphertext, `${doc.submissionId}.pgp`);
  await storage.createFile(bucketId, doc.storageFileId, finalFile, [Permission.read(Role.team(teamId))]);

  for (const partId of partIds) {
    await storage.deleteFile(bucketId, partId).catch(() => {});
  }

  const updated = await databases.updateDocument(dbId, collectionId, doc.$id, {
    status: "AVAILABLE",
    encryptedFileSize: claimedSize,
    ciphertextHash: claimedHash,
    partFileIds: "[]",
  });

  await processSubmissionNotification(databases, dbId, collectionId, updated, log, error);

  return { status: 200, body: { submissionId: doc.submissionId, status: "AVAILABLE" } };
}

export async function handleAbort(body) {
  const auth = await verifyUploadToken(body.uploadToken, requireEnv("UPLOAD_AUTHORIZATION_SECRET"));
  if (!auth.ok) return { status: 401, body: { error: auth.error } };

  const dbId = requireEnv("APPWRITE_DATABASE_ID");
  const collectionId = requireEnv("APPWRITE_SUBMISSIONS_COLLECTION_ID");
  const bucketId = requireEnv("APPWRITE_STORAGE_BUCKET_ID");
  const databases = new Databases(adminClient());
  const storage = new Storage(adminClient());

  const doc = await databases.getDocument(dbId, collectionId, auth.submissionId);
  for (const partId of parsePartIds(doc)) {
    if (partId) await storage.deleteFile(bucketId, partId).catch(() => {});
  }
  await databases.deleteDocument(dbId, collectionId, doc.$id);
  return { status: 200, body: { aborted: true } };
}

export async function handleAdminDelete(body, userId) {
  await assertAdmin(userId);
  const submissionId = String(body.submissionId || "").trim();
  if (!submissionId) return { status: 400, body: { error: "Missing submissionId" } };

  const dbId = requireEnv("APPWRITE_DATABASE_ID");
  const collectionId = requireEnv("APPWRITE_SUBMISSIONS_COLLECTION_ID");
  const bucketId = requireEnv("APPWRITE_STORAGE_BUCKET_ID");
  const databases = new Databases(adminClient());
  const storage = new Storage(adminClient());

  const doc = await databases.getDocument(dbId, collectionId, submissionId);
  await storage.deleteFile(bucketId, doc.storageFileId).catch(() => {});
  for (const partId of parsePartIds(doc)) {
    if (partId) await storage.deleteFile(bucketId, partId).catch(() => {});
  }
  await databases.deleteDocument(dbId, collectionId, submissionId);
  return { status: 200, body: { submissionId, deleted: true } };
}

async function deleteSubmissionDocument(doc) {
  const dbId = requireEnv("APPWRITE_DATABASE_ID");
  const collectionId = requireEnv("APPWRITE_SUBMISSIONS_COLLECTION_ID");
  const bucketId = requireEnv("APPWRITE_STORAGE_BUCKET_ID");
  const databases = new Databases(adminClient());
  const storage = new Storage(adminClient());
  const submissionId = doc.submissionId || doc.$id;
  if (doc.storageFileId) await storage.deleteFile(bucketId, doc.storageFileId).catch(() => {});
  for (const partId of parsePartIds(doc)) {
    if (partId) await storage.deleteFile(bucketId, partId).catch(() => {});
  }
  await databases.deleteDocument(dbId, collectionId, submissionId);
  return submissionId;
}

export async function handleAdminBulkDelete(body, userId) {
  await assertAdmin(userId);
  const dbId = requireEnv("APPWRITE_DATABASE_ID");
  const collectionId = requireEnv("APPWRITE_SUBMISSIONS_COLLECTION_ID");
  const databases = new Databases(adminClient());
  const statusFilter = String(body.status || "").trim();

  let targets = [];
  if (body.deleteAll === true) {
    const queries = [Query.limit(100)];
    if (statusFilter) queries.push(Query.equal("status", statusFilter));
    let offset = 0;
    for (;;) {
      const page = await databases.listDocuments(dbId, collectionId, [
        ...queries,
        Query.offset(offset),
        Query.orderDesc("createdAt"),
      ]);
      targets.push(...page.documents);
      if (page.documents.length < 100) break;
      offset += 100;
    }
  } else {
    const ids = Array.isArray(body.submissionIds) ? body.submissionIds.map(String).filter(Boolean) : [];
    for (const submissionId of ids) {
      try {
        const doc = await databases.getDocument(dbId, collectionId, submissionId);
        targets.push(doc);
      } catch {
        /* skip missing */
      }
    }
  }

  const deleted = [];
  const errors = [];
  for (const doc of targets) {
    try {
      deleted.push(await deleteSubmissionDocument(doc));
    } catch (e) {
      errors.push({ submissionId: doc.submissionId || doc.$id, error: e?.message || String(e) });
    }
  }
  return { status: 200, body: { deleted: deleted.length, submissionIds: deleted, errors } };
}

export async function handleAdminPatch(body, userId) {
  await assertAdmin(userId);
  const submissionId = String(body.submissionId || "").trim();
  const patch = {};
  if (body.markDownloaded) {
    patch.status = "DOWNLOADED";
    patch.downloadedAt = new Date().toISOString();
  }
  if (body.markVerified) {
    patch.status = "VERIFIED";
    patch.verifiedAt = new Date().toISOString();
  }
  if (!submissionId || !Object.keys(patch).length) {
    return { status: 400, body: { error: "Invalid admin update" } };
  }

  const databases = new Databases(adminClient());
  const doc = await databases.updateDocument(
    requireEnv("APPWRITE_DATABASE_ID"),
    requireEnv("APPWRITE_SUBMISSIONS_COLLECTION_ID"),
    submissionId,
    patch,
  );
  return { status: 200, body: { submissionId: doc.submissionId, status: doc.status } };
}

export async function handleAdminNotificationRetry(body, userId, log, error) {
  await assertAdmin(userId);
  const submissionId = String(body.submissionId || "").trim();
  if (!submissionId) return { status: 400, body: { error: "Missing submissionId" } };
  const dbId = requireEnv("APPWRITE_DATABASE_ID");
  const collectionId = requireEnv("APPWRITE_SUBMISSIONS_COLLECTION_ID");
  const databases = new Databases(adminClient());
  const doc = await databases.getDocument(dbId, collectionId, submissionId);
  if (doc.status !== "AVAILABLE") {
    return { status: 400, body: { error: "Submission not available" } };
  }
  await processSubmissionNotification(databases, dbId, collectionId, doc, log, error);
  const refreshed = await databases.getDocument(dbId, collectionId, submissionId);
  return { status: 200, body: { submissionId, notificationStatus: refreshed.notificationStatus } };
}