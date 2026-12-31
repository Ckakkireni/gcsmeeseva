import { encryptBinaryToArmored } from "./crypto/encryptionService.js";
import { buildInternalSubmissionZip } from "./packaging/submissionPackage.js";
import { SECURITY_LIMITS } from "./validation/securityLimits.js";
import { uint8ArrayToBase64 } from "./utils/base64.js";

/** Alternative Brevo attachment: genuine .txt with ASCII-armored ciphertext. */
export async function createArmoredTxtSubmission({ serviceName, fields, documents, privacyAccepted, armoredPublicKey }) {
  const { referenceId, internalZipBytes } = await buildInternalSubmissionZip({
    serviceName,
    fields,
    documents,
    privacyAccepted,
  });
  const armored = await encryptBinaryToArmored(internalZipBytes, armoredPublicKey);
  const bytes = new TextEncoder().encode(armored);
  if (bytes.byteLength > SECURITY_LIMITS.maxEncryptedPgpBytes) {
    throw new Error("Armored payload too large");
  }
  const attachmentFilename = `submission-${referenceId}.txt`;
  const attachmentBase64 = uint8ArrayToBase64(bytes);
  return { referenceId, attachmentFilename, attachmentBase64, format: "armored-txt" };
}