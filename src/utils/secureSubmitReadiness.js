import { validateRequiredServiceDocuments } from "./serviceDocumentValidation.js";

/**
 * Whether the secure submit button should be enabled (member/public service forms).
 * @returns {{ ready: boolean, reason?: string, message?: string }}
 */
export function evaluateSecureSubmitReadiness({
  secureOpen,
  validateRequired,
  requiredFieldNames,
  fields,
  docs,
  documentKeys = [],
  privacyAccepted,
  captchaToken,
  captchaBypass,
  appwriteConfigured,
  consentOk = true,
}) {
  if (!secureOpen) {
    return { ready: false, reason: "unavailable" };
  }
  if (!consentOk) {
    return { ready: false, reason: "consent", message: "Please accept the consent on this form." };
  }
  const fieldMessage = validateRequired(requiredFieldNames, fields);
  if (fieldMessage) {
    return { ready: false, reason: "fields", message: fieldMessage };
  }
  const docMessage = validateRequiredServiceDocuments(docs, documentKeys);
  if (docMessage) {
    return { ready: false, reason: "documents", message: docMessage };
  }
  if (appwriteConfigured && !privacyAccepted) {
    return { ready: false, reason: "privacy", message: "Accept the privacy and retention notice before submitting." };
  }
  if (appwriteConfigured && !captchaBypass && !captchaToken?.trim()) {
    return { ready: false, reason: "captcha", message: "Complete the security check before submitting." };
  }
  return { ready: true };
}

export function secureSubmitHint(readiness) {
  if (readiness.ready || !readiness.reason) return "";
  if (readiness.message) return readiness.message;
  return "";
}