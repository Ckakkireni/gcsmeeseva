import { viteUploadLimits } from "../../shared/validation/envLimits.js";
import { SECURITY_LIMITS } from "../../shared/validation/securityLimits.js";

const resolved = viteUploadLimits();

export const uploadLimits = {
  maxFileBytes: resolved.maxFileBytes || SECURITY_LIMITS.maxFileBytes,
  maxTotalOriginalBytes: resolved.maxTotalOriginalBytes || SECURITY_LIMITS.maxTotalOriginalBytes,
  maxFileCount: resolved.maxFileCount || SECURITY_LIMITS.maxFileCount,
  maxEncryptedPgpBytes: resolved.maxEncryptedPgpBytes || SECURITY_LIMITS.maxEncryptedPgpBytes,
  retentionDays: resolved.retentionDays || SECURITY_LIMITS.retentionDays,
  maxFilesPerGroup: 3,
};