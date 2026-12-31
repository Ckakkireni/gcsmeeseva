import { assertExpectedPublicKeyFingerprint } from "../../shared/crypto/publicKeyVerify.js";
import { createSecureBinarySubmission } from "../../shared/securePipeline.js";
import { SECURITY_LIMITS } from "../../shared/validation/securityLimits.js";
import { validateDocumentBatch } from "../../shared/validation/fileValidation.js";
import { DEFAULT_CHUNK_BYTES } from "../../shared/appwrite/uploadAuthorization.js";
import { assertAppwriteConfigured, getAppwriteConfig } from "./appwrite/config.js";
import { executeSubmissionFunction } from "./appwrite/functionExec.js";
import { humanizeFieldLabel } from "../utils/adminSubmissionMeta.js";

async function fileToUint8Array(file) {
  const buf = await file.arrayBuffer();
  return new Uint8Array(buf);
}

async function sha256Hex(data) {
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}

function uint8ToBase64(bytes) {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export async function loadRecipientPublicKey() {
  const inline = import.meta.env.VITE_RECIPIENT_PUBLIC_KEY_ARMORED;
  let armored;
  if (inline?.trim()) {
    armored = inline.trim();
  } else {
    const res = await fetch("/gcs-recipient-public-key.asc");
    if (!res.ok) {
      throw new Error("Recipient public key is not configured.");
    }
    armored = await res.text();
  }
  if (armored.startsWith("#")) {
    throw new Error("Recipient public key is not configured.");
  }
  await assertExpectedPublicKeyFingerprint(armored, import.meta.env.VITE_RECIPIENT_PUBLIC_KEY_FINGERPRINT);
  return armored;
}

async function uploadEncryptedChunks(pgpBinary, { uploadToken, chunkSize, onProgress }) {
  const size = pgpBinary.byteLength;
  const step = chunkSize || DEFAULT_CHUNK_BYTES;
  let offset = 0;
  let index = 0;
  while (offset < size) {
    const end = Math.min(offset + step, size);
    const slice = pgpBinary.subarray(offset, end);
    await executeSubmissionFunction({
      action: "upload-chunk",
      uploadToken,
      chunkIndex: index,
      chunkBase64: uint8ToBase64(slice),
    });
    offset = end;
    index += 1;
    onProgress?.(`uploading-${Math.round((offset / size) * 100)}`);
  }
}

/**
 * @param {{
 *   serviceName: string;
 *   fields: Record<string, string>;
 *   docKeys: string[];
 *   docs: Record<string, File[]>;
 *   extraDocuments?: Array<{ docKey: string; originalName: string; file: File }>;
 *   privacyAccepted: boolean;
 *   captchaToken: string;
 *   onProgress?: (phase: string) => void;
 * }} input
 */
export async function submitSecureEncryptedPackage(input) {
  assertAppwriteConfigured();
  if (!input.captchaToken?.trim()) {
    throw new Error("Complete the security check before submitting.");
  }
  if (!input.privacyAccepted) {
    throw new Error("Please accept the privacy and retention notice before submitting.");
  }

  const documents = [];
  for (const docKey of input.docKeys) {
    for (const file of input.docs[docKey] ?? []) {
      documents.push({
        docKey,
        originalName: file.name,
        data: await fileToUint8Array(file),
      });
    }
  }
  for (const extra of input.extraDocuments ?? []) {
    documents.push({
      docKey: extra.docKey,
      originalName: extra.originalName,
      data: await fileToUint8Array(extra.file),
    });
  }
  validateDocumentBatch(documents);

  input.onProgress?.("encrypting");
  const armoredPublicKey = await loadRecipientPublicKey();
  const fingerprint = String(import.meta.env.VITE_RECIPIENT_PUBLIC_KEY_FINGERPRINT || "")
    .toUpperCase()
    .replace(/\s/g, "");

  const pkg = await createSecureBinarySubmission({
    serviceName: input.serviceName,
    fields: input.fields,
    documents,
    privacyAccepted: input.privacyAccepted,
    armoredPublicKey,
  });

  const ciphertextHash = await sha256Hex(pkg.pgpBinary);
  const encryptedFileSize = pkg.pgpBinary.byteLength;

  const labelMap = input.fieldLabels ?? {};
  const attachmentSummary = documents.map((d) => ({
    docKey: d.docKey,
    originalName: d.originalName,
  }));
  const formFieldsMeta = Object.entries(input.fields).map(([name, value]) => ({
    name,
    label: labelMap[name] || humanizeFieldLabel(name),
    filled: String(value ?? "").trim().length > 0,
  }));

  input.onProgress?.("authorizing");
  const prepared = await executeSubmissionFunction({
    action: "prepare",
    captchaToken: input.captchaToken,
    keyFingerprint: fingerprint,
    schemaVersion: SECURITY_LIMITS.manifestVersion,
    encryptedFileSize,
    serviceName: input.serviceName,
    attachmentSummary,
    formFieldsMeta,
  });

  input.onProgress?.("uploading");
  try {
    await uploadEncryptedChunks(pkg.pgpBinary, {
      uploadToken: prepared.uploadToken,
      chunkSize: prepared.chunkSize,
      onProgress: input.onProgress,
    });
  } catch (err) {
    await executeSubmissionFunction({ action: "abort", uploadToken: prepared.uploadToken }).catch(() => {});
    throw err;
  }

  input.onProgress?.("finalizing");
  await executeSubmissionFunction({
    action: "finalize",
    uploadToken: prepared.uploadToken,
    ciphertextHash,
    encryptedFileSize,
  });

  return { referenceId: prepared.submissionId, ...prepared, status: "AVAILABLE" };
}