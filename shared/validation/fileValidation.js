import { SECURITY_LIMITS } from "./securityLimits.js";

/**
 * @param {Array<{ data: Uint8Array }>} documents
 */
export function validateDocumentBatch(documents) {
  if (documents.length > SECURITY_LIMITS.maxFileCount) {
    throw new Error("Too many attachments");
  }
  let total = 0;
  for (const doc of documents) {
    total += doc.data.byteLength;
    if (doc.data.byteLength > SECURITY_LIMITS.maxFileBytes) {
      throw new Error(`File exceeds ${SECURITY_LIMITS.maxFileBytes} bytes`);
    }
  }
  if (total > SECURITY_LIMITS.maxTotalOriginalBytes) {
    throw new Error("Combined document size exceeds limit");
  }
}