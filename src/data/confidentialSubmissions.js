import { isAppwriteConfigured } from "../services/appwrite/config.js";

/** PAAM wizard slugs — always confidential. */
export const PAAM_CONFIDENTIAL_SLUGS = new Set(["paam-new-pan", "paam-correction-pan"]);

export const PII_ONLY_MEMBER_SLUGS = new Set([
  "track-pan",
  "pan-find-aadhaar",
  "pan-detail",
  "pan-by-mobile",
  "credit-report",
  "find-address",
  "mobile-data",
  "gst-info",
  "passport-verification",
  "epan-copy",
  "voter-link",
  "voter-pdf",
  "link-aadhaar",
  "unified-search",
]);

const SENSITIVE_FIELD_NAMES = new Set([
  "aadhaar",
  "aadhar",
  "pan",
  "existingpan",
  "passportnumber",
  "passportno",
  "voterid",
  "rationnumber",
  "ricecardnumber",
]);

function fieldDefsIncludeSensitivePII(fieldDefs) {
  return (fieldDefs ?? []).some((f) => SENSITIVE_FIELD_NAMES.has(String(f.name).toLowerCase()));
}

export function isConfidentialSubmission(opts) {
  const { slug, docKeys = [], context = "member", fieldDefs } = opts;
  if (context === "paam" || (slug && PAAM_CONFIDENTIAL_SLUGS.has(slug))) return true;
  if (docKeys.length > 0) return true;
  if (slug && PII_ONLY_MEMBER_SLUGS.has(slug)) return true;
  if (fieldDefsIncludeSensitivePII(fieldDefs)) return true;
  return false;
}

/** True when encrypted Appwrite submission is available (required for confidential flows). */
export function confidentialSubmissionAllowed(slug, docKeys, context, fieldDefs) {
  if (!isConfidentialSubmission({ slug, docKeys, context, fieldDefs })) {
    return true;
  }
  return isAppwriteConfigured();
}

export const CONFIDENTIAL_UNAVAILABLE_MESSAGE =
  "Secure submission is temporarily unavailable. Your identity details and documents are not sent until encryption and storage are configured. Please try again later or visit our office.";

export const FORM_SUBMIT_UNAVAILABLE_MESSAGE =
  "Online submission is not available until Appwrite is configured. Please call or visit our office.";