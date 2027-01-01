import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const E2E_FIXTURES_DIR = path.join(__dirname, "..", "fixtures");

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

/** Dummy files under e2e/fixtures (safe for production E2E). */
export const DUMMY_FIXTURE_MAP = {
  photo: "dummy-photo.jpg",
  signature: "dummy-photo.jpg",
  aadhar_card: "aadhaar.pdf",
  dob_proof: "dob-proof.pdf",
  existing_pan_card: "pancard.pdf",
  pan_card: "pancard.pdf",
  address_proof: "address-proof.pdf",
  passport: "aadhaar.pdf",
  payment_proof: "dummy.pdf",
  gst_certificate: "dummy.pdf",
  id_proof: "aadhaar.pdf",
  business_proof: "dummy.pdf",
  current_bill: "dummy.pdf",
  rental_agreement: "dummy.pdf",
  property_tax_bill: "dummy.pdf",
  shop_photo: "dummy-photo.jpg",
  shop_photo_labour: "dummy-photo.jpg",
  oci_card: "aadhaar.pdf",
  family_aadhar_same_surname: "aadhaar.pdf",
  marriage_card: "dummy.pdf",
  wedding_photo: "dummy-photo.jpg",
  witness_aadhaar: "aadhaar.pdf",
  income_certificate: "dummy.pdf",
  bank_passbook: "dummy.pdf",
  pelli_card: "dummy.pdf",
  rc_copy: "dummy.pdf",
  dl_copy: "dummy.pdf",
  voter_id: "dummy.pdf",
  ration_card: "dummy.pdf",
  form_16: "dummy.pdf",
  itr_ack: "dummy.pdf",
  salary_slip: "dummy.pdf",
  company_pan: "pancard.pdf",
  company_registration: "dummy.pdf",
  electricity_bill: "dummy.pdf",
};

export function useDummyFixtures() {
  return process.env.GCS_USE_DUMMY_DOCS === "1" || process.env.GCS_E2E_BASE_URL?.includes("vercel.app");
}

export function docsDirReady() {
  if (useDummyFixtures()) return true;
  try {
    return fs.existsSync(TEST_DOCS_DIR) && fs.statSync(TEST_DOCS_DIR).isDirectory();
  } catch {
    return false;
  }
}

export function resolveDocPath(slot) {
  if (useDummyFixtures()) {
    const fileName = DUMMY_FIXTURE_MAP[slot] ?? "dummy.pdf";
    const full = path.join(E2E_FIXTURES_DIR, fileName);
    if (!fs.existsSync(full)) {
      throw new Error(`Missing e2e fixture: ${full}`);
    }
    return full;
  }
  const fileName = DOCUMENT_FILE_MAP[slot];
  if (!fileName) {
    const generic = path.join(E2E_FIXTURES_DIR, "dummy.pdf");
    if (fs.existsSync(generic)) return generic;
    throw new Error(`No test file mapped for document slot: ${slot}`);
  }
  const full = path.join(TEST_DOCS_DIR, fileName);
  if (!fs.existsSync(full)) {
    throw new Error(`Missing test document: ${full}`);
  }
  return full;
}

export function resolveGenericDummyPdf() {
  return path.join(E2E_FIXTURES_DIR, "dummy.pdf");
}

export function resolveGenericDummyPhoto() {
  return path.join(E2E_FIXTURES_DIR, "dummy-photo.jpg");
}

export function listRequiredDocFiles(slots) {
  return slots.map((slot) => resolveDocPath(slot));
}