import { Query } from "appwrite";
import { getDatabases } from "./client.js";
import { getAppwriteConfig } from "./config.js";

const PAGE_SIZE = 50;

export async function listContactEnquiries({ offset = 0, limit = PAGE_SIZE } = {}) {
  const { databaseId, contactCollectionId } = getAppwriteConfig();
  if (!contactCollectionId) {
    throw new Error("Contact collection is not configured.");
  }
  const databases = getDatabases();
  return databases.listDocuments(databaseId, contactCollectionId, [
    Query.limit(limit),
    Query.offset(offset),
    Query.orderDesc("createdAt"),
  ]);
}

export async function deleteContactEnquiry(documentId) {
  const { databaseId, contactCollectionId } = getAppwriteConfig();
  if (!contactCollectionId) {
    throw new Error("Contact collection is not configured.");
  }
  const databases = getDatabases();
  await databases.deleteDocument(databaseId, contactCollectionId, documentId);
}