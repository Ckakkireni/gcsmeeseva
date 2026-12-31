import { Client, Databases, Query, Storage } from "node-appwrite";
import { retryEligibleNotifications } from "../../../../shared/appwrite/serverNotificationService.js";

function requireEnv(name) {
  const v = process.env[name];
  if (!v?.trim()) throw new Error(`Missing ${name}`);
  return v.trim();
}

function adminClient() {
  return new Client()
    .setEndpoint(requireEnv("APPWRITE_ENDPOINT"))
    .setProject(requireEnv("APPWRITE_PROJECT_ID"))
    .setKey(requireEnv("APPWRITE_API_KEY"));
}

function parsePartIds(doc) {
  try {
    return JSON.parse(doc.partFileIds || "[]");
  } catch {
    return [];
  }
}

async function deleteDocArtifacts(storage, bucketId, doc) {
  await storage.deleteFile(bucketId, doc.storageFileId).catch(() => {});
  for (const partId of parsePartIds(doc)) {
    if (partId) await storage.deleteFile(bucketId, partId).catch(() => {});
  }
}

export default async function ({ res, log, error }) {
  const summary = { expired: 0, abandoned: 0, notificationRetries: 0, failures: 0 };
  try {
    const dbId = requireEnv("APPWRITE_DATABASE_ID");
    const collectionId = requireEnv("APPWRITE_SUBMISSIONS_COLLECTION_ID");
    const bucketId = requireEnv("APPWRITE_STORAGE_BUCKET_ID");
    const client = adminClient();
    const databases = new Databases(client);
    const storage = new Storage(client);
    const nowIso = new Date().toISOString();

    summary.notificationRetries = await retryEligibleNotifications(databases, dbId, collectionId, log, error);

    const expired = await databases.listDocuments(dbId, collectionId, [
      Query.lessThanEqual("expiresAt", nowIso),
      Query.limit(100),
    ]);

    for (const doc of expired.documents) {
      try {
        await deleteDocArtifacts(storage, bucketId, doc);
        await databases.deleteDocument(dbId, collectionId, doc.$id);
        summary.expired += 1;
      } catch (e) {
        summary.failures += 1;
        error(e?.message || String(e));
      }
    }

    for (const status of ["UPLOAD_PENDING", "UPLOADING"]) {
      const abandoned = await databases.listDocuments(dbId, collectionId, [
        Query.equal("status", status),
        Query.lessThanEqual("uploadExpiresAt", nowIso),
        Query.limit(100),
      ]);
      for (const doc of abandoned.documents) {
        try {
          await deleteDocArtifacts(storage, bucketId, doc);
          await databases.deleteDocument(dbId, collectionId, doc.$id);
          summary.abandoned += 1;
        } catch (e) {
          summary.failures += 1;
          error(e?.message || String(e));
        }
      }
    }

    log(JSON.stringify(summary));
    return res.json(summary, 200);
  } catch (err) {
    error(err?.message || String(err));
    return res.json({ error: "Cleanup failed", ...summary }, 500);
  }
}