import { SECURITY_LIMITS } from "./securityLimits.js";

function readMb(env, key, fallbackMb) {
  const v = env?.[key];
  if (v === undefined || v === "") return fallbackMb * 1024 * 1024;
  const n = Number(v);
  if (!Number.isFinite(n) || n <= 0) return fallbackMb * 1024 * 1024;
  return n * 1024 * 1024;
}

function readCount(env, key, fallback) {
  const v = env?.[key];
  if (v === undefined || v === "") return fallback;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}

export function resolveUploadLimitsFromEnv(env = {}) {
  return {
    maxFileBytes: readMb(env, "MAX_INDIVIDUAL_FILE_SIZE_MB", 20) ||
      readMb(env, "VITE_MAX_INDIVIDUAL_FILE_SIZE_MB", 20),
    maxTotalOriginalBytes: readMb(env, "MAX_TOTAL_DOCUMENT_SIZE_MB", 45) ||
      readMb(env, "VITE_MAX_TOTAL_DOCUMENT_SIZE_MB", 45),
    maxFileCount: readCount(env, "MAX_DOCUMENT_COUNT", SECURITY_LIMITS.maxFileCount) ||
      readCount(env, "VITE_MAX_DOCUMENT_COUNT", SECURITY_LIMITS.maxFileCount),
    maxEncryptedPgpBytes: readMb(env, "MAX_ENCRYPTED_SUBMISSION_SIZE_MB", 50) ||
      readMb(env, "VITE_MAX_ENCRYPTED_SUBMISSION_SIZE_MB", 50),
    retentionDays: readCount(env, "RETENTION_DAYS", SECURITY_LIMITS.retentionDays),
    storageSoftLimitBytes: readMb(env, "STORAGE_SOFT_LIMIT_MB", 1500),
    storageHardLimitBytes: readMb(env, "STORAGE_HARD_LIMIT_MB", 1800),
  };
}

export function viteUploadLimits() {
  const env =
    typeof import.meta !== "undefined" && import.meta.env ? import.meta.env : {};
  return resolveUploadLimitsFromEnv(env);
}