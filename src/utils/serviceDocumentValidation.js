import { DOCUMENT_LABELS } from "../data/servicesCatalog.js";

export function missingRequiredDocumentKeys(docs, docKeys) {
  if (!docKeys?.length) return [];
  return docKeys.filter((key) => !docs?.[key]?.length);
}

/** Every configured slot on the form must have at least one file. */
export function validateRequiredServiceDocuments(docs, docKeys) {
  const missing = missingRequiredDocumentKeys(docs, docKeys);
  if (!missing.length) return "";
  const key = missing[0];
  return `Upload: ${DOCUMENT_LABELS[key] ?? key}`;
}

/** Form-level message plus per-slot errors for DocumentUploadField. */
export function requiredDocumentFieldErrors(docs, docKeys) {
  const missing = missingRequiredDocumentKeys(docs, docKeys);
  if (!missing.length) return { message: "", docErrors: {} };
  const docErrors = Object.fromEntries(
    missing.map((key) => [key, `Upload: ${DOCUMENT_LABELS[key] ?? key}`]),
  );
  return { message: docErrors[missing[0]], docErrors };
}