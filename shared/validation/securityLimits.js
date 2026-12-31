/** Central upload limits — align frontend, functions, and docs. */
export const SECURITY_LIMITS = {
  maxFileBytes: 20 * 1024 * 1024,
  maxTotalOriginalBytes: 45 * 1024 * 1024,
  maxFileCount: 20,
  maxFormJsonBytes: 64 * 1024,
  maxEncryptedPgpBytes: 50 * 1024 * 1024,
  maxOuterZipBytes: 50 * 1024 * 1024,
  maxRequestBytes: 52 * 1024 * 1024,
  maxDecompressedArchiveBytes: 55 * 1024 * 1024,
  maxArchiveEntries: 64,
  maxOuterZipEntries: 1,
  manifestVersion: 1,
  retentionDays: 7,
  storageSoftLimitBytes: 1500 * 1024 * 1024,
  storageHardLimitBytes: 1800 * 1024 * 1024,
};

export const OUTER_ZIP_PGP_NAME_PATTERN = /^submission-[A-Za-z0-9_-]+\.pgp$/;

export const SUBMISSION_STATUSES = [
  "UPLOAD_PENDING",
  "UPLOADING",
  "AVAILABLE",
  "DOWNLOADED",
  "VERIFIED",
  "DELETE_PENDING",
  "FAILED",
];