/** Non-confidential operational metadata only — no customer PII. */
export const SUBMISSION_COLLECTION_ATTRIBUTES = {
  submissionId: "string",
  storageFileId: "string",
  createdAt: "datetime",
  expiresAt: "datetime",
  encryptedFileSize: "integer",
  ciphertextHash: "string",
  schemaVersion: "integer",
  keyFingerprint: "string",
  status: "enum",
  downloadedAt: "datetime",
  verifiedAt: "datetime",
};

export const SUBMISSION_ID_PATTERN = /^[a-f0-9]{16}$|^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;