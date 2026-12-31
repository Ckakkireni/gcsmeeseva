import { Query } from "appwrite";
import { fetchWithAppwriteSession, getDatabases, getStorage } from "./client.js";
import { getAppwriteConfig } from "./config.js";
import { executeSubmissionFunction } from "./functionExec.js";

const PAGE_SIZE = 25;

export async function getSubmission(submissionId) {
  const { databaseId, submissionsCollectionId } = getAppwriteConfig();
  const databases = getDatabases();
  return databases.getDocument(databaseId, submissionsCollectionId, submissionId);
}

export async function listSubmissions({ status, search, offset = 0, limit = PAGE_SIZE } = {}) {
  const { databaseId, submissionsCollectionId } = getAppwriteConfig();
  const queries = [Query.limit(limit), Query.offset(offset), Query.orderDesc("createdAt")];
  if (status) queries.push(Query.equal("status", status));
  if (search?.trim()) queries.push(Query.equal("submissionId", search.trim()));
  const databases = getDatabases();
  return databases.listDocuments(databaseId, submissionsCollectionId, queries);
}

export async function downloadSubmissionFile(storageFileId) {
  const { bucketId } = getAppwriteConfig();
  const storage = getStorage();
  const url = storage.getFileDownload(bucketId, storageFileId);
  const res = await fetchWithAppwriteSession(url, "GET");
  if (!res.ok) {
    let detail = "Download failed";
    try {
      const body = await res.json();
      if (body?.message) detail = body.message;
      if (body?.type === "storage_file_not_found") {
        detail =
          "Encrypted file is missing in Storage (upload may not have finished, or it was deleted). Check status is AVAILABLE in Appwrite Console → Storage.";
      }
    } catch {
      /* ignore */
    }
    throw new Error(detail);
  }
  return res.blob();
}

export function canDownloadSubmission(row) {
  if (!row?.storageFileId) return false;
  const size = Number(row.encryptedFileSize) || 0;
  const status = row.status || "";
  return size > 0 && ["AVAILABLE", "DOWNLOADED", "VERIFIED"].includes(status);
}

export async function markSubmissionDownloaded(submissionId) {
  return executeSubmissionFunction({
    action: "admin-patch",
    submissionId,
    markDownloaded: true,
  });
}

export async function markSubmissionVerified(submissionId) {
  return executeSubmissionFunction({
    action: "admin-patch",
    submissionId,
    markVerified: true,
  });
}

export async function deleteSubmission(submissionId) {
  return executeSubmissionFunction({
    action: "admin-delete",
    submissionId,
  });
}

export async function deleteSubmissionsBulk({ submissionIds, deleteAll, status } = {}) {
  return executeSubmissionFunction({
    action: "admin-delete-bulk",
    submissionIds,
    deleteAll,
    status,
  });
}

export async function retrySubmissionNotification(submissionId) {
  return executeSubmissionFunction({
    action: "admin-notification-retry",
    submissionId,
  });
}