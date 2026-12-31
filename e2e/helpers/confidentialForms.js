import {
  confidentialSubmissionAllowed,
  isConfidentialSubmission,
} from "../../src/data/confidentialSubmissions.js";

export function memberDashboardSubmissionBlocked(slug, config) {
  const docKeys = config.documents ?? [];
  if (!isConfidentialSubmission({ slug, docKeys, fieldDefs: config.fields, context: "member" })) {
    return false;
  }
  return !confidentialSubmissionAllowed(slug, docKeys, "member");
}

export function publicServiceSubmissionBlocked(slug, config) {
  const docKeys = config.documents ?? [];
  if (!isConfidentialSubmission({ slug, docKeys, fieldDefs: config.fields, context: "public" })) {
    return false;
  }
  return !confidentialSubmissionAllowed(slug, docKeys, "public");
}

export const CONFIDENTIAL_UNAVAILABLE_PATTERN = /Secure document submission is temporarily unavailable/i;