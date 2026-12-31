import { encryptBinaryWithPublicKey } from "./crypto/encryptionService.js";
import { buildOuterSubmissionZip } from "./packaging/outerZip.js";
import { buildInternalSubmissionZip } from "./packaging/submissionPackage.js";
import { SECURITY_LIMITS } from "./validation/securityLimits.js";
import { uint8ArrayToBase64 } from "./utils/base64.js";

/**
 * Appwrite path: internal ZIP → binary OpenPGP (no outer ZIP / Base64).
 */
export async function createSecureBinarySubmission({
  serviceName,
  fields,
  documents,
  privacyAccepted,
  armoredPublicKey,
}) {
  const { referenceId, internalZipBytes } = await buildInternalSubmissionZip({
    serviceName,
    fields,
    documents,
    privacyAccepted,
  });
  const pgpBinary = await encryptBinaryWithPublicKey(internalZipBytes, armoredPublicKey);
  if (pgpBinary.byteLength > SECURITY_LIMITS.maxEncryptedPgpBytes) {
    throw new Error("Encrypted submission exceeds maximum size");
  }
  const attachmentFilename = `submission-${referenceId}.pgp`;
  return { referenceId, attachmentFilename, pgpBinary, internalZipBytes };
}

/**
 * Legacy email/worker path: internal ZIP → PGP → outer ZIP → base64.
 */
export async function createSecureSubmissionPackage({ serviceName, fields, documents, privacyAccepted, armoredPublicKey }) {
  const { referenceId, internalZipBytes } = await buildInternalSubmissionZip({
    serviceName,
    fields,
    documents,
    privacyAccepted,
  });

  const pgpBinary = await encryptBinaryWithPublicKey(internalZipBytes, armoredPublicKey);
  const { outerZipBytes, attachmentFilename } = await buildOuterSubmissionZip(referenceId, pgpBinary);

  const attachmentBase64 = uint8ArrayToBase64(outerZipBytes);

  const requestJson = JSON.stringify({ referenceId, attachmentBase64, attachmentFilename });
  if (new TextEncoder().encode(requestJson).byteLength > SECURITY_LIMITS.maxRequestBytes) {
    throw new Error("Request payload too large after Base64 encoding");
  }

  return { referenceId, attachmentFilename, attachmentBase64, outerZipBytes, pgpBinary, internalZipBytes };
}