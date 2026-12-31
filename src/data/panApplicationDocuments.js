/** Required uploads for new PAN and PAN correction (UTI, NSDL e-KYC, PAAM). */
export const PAN_NEW_DOCUMENT_KEYS = ["aadhar_card", "dob_proof", "photo", "signature"];

export const PAN_CORRECTION_DOCUMENT_KEYS = [...PAN_NEW_DOCUMENT_KEYS, "existing_pan_card"];

export const PAN_DOCUMENT_LABELS = {
  aadhar_card: "Aadhar card",
  dob_proof: "Date of birth proof",
  photo: "Passport photo",
  signature: "Signature",
  existing_pan_card: "Existing PAN card",
};

export function validatePanApplicationDocuments(docs, { correction = false } = {}) {
  const keys = correction ? PAN_CORRECTION_DOCUMENT_KEYS : PAN_NEW_DOCUMENT_KEYS;
  for (const key of keys) {
    if (!docs[key]?.length) {
      return `Upload: ${PAN_DOCUMENT_LABELS[key]}`;
    }
  }
  return "";
}

export const PAN_NEW_DOCUMENTS_ASIDE =
  "Aadhar card, date of birth proof, passport photo and signature.";

export const PAN_CORRECTION_DOCUMENTS_ASIDE =
  `${PAN_NEW_DOCUMENTS_ASIDE} For correction, also upload existing PAN card.`;