import fs from "node:fs";
import path from "node:path";

/** Override with env var on CI or other machines. */
export const TEST_DOCS_DIR =
  process.env.GCS_TEST_DOCS_DIR ??
  "C:\\Users\\kakkirc\\OneDrive - Carrier Corporation\\AG888645\\Downloads\\Aadhar_PAN Cards";

/** Logical document slot → file name inside TEST_DOCS_DIR. */
export const DOCUMENT_FILE_MAP = {
  photo: "Signature.jpg",
  signature: "Signature.jpg",
  aadhar_card: "Soumya1_Aadhar.pdf",
  dob_proof: "Soumya1_Aadhar.pdf",
  existing_pan_card: "Soumya Pan Card.docx",
  pan_card: "Soumya Pan Card.docx",
  address_proof: "Soumya1_Aadhar.pdf",
  passport: "NareshAadhar.pdf",
};

export function docsDirReady() {
  try {
    return fs.existsSync(TEST_DOCS_DIR) && fs.statSync(TEST_DOCS_DIR).isDirectory();
  } catch {
    return false;
  }
}

export function resolveDocPath(slot) {
  const fileName = DOCUMENT_FILE_MAP[slot];
  if (!fileName) throw new Error(`No test file mapped for document slot: ${slot}`);
  const full = path.join(TEST_DOCS_DIR, fileName);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing test document: ${full}`);
  }
  return full;
}

export function listRequiredDocFiles(slots) {
  return slots.map((slot) => resolveDocPath(slot));
}