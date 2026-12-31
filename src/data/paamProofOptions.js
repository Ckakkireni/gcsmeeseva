/** Fixed Aadhaar proof text (identity & address) on NSDL PAAM forms. */
export const PAAM_AADHAAR_PROOF_TEXT =
  "AADHAAR Card issued by the Unique Identification Authority of India";

/** Proof of DOB options (values sent in form / email). */
export const PAAM_PROOF_DOB_OPTIONS = [
  "Driving License",
  "Matriculation certificate",
  "Passport",
  "Birth certificate issued by the municipal authority or any office authorised to issue birth and death certificate by the Registrar of Birth and Deaths or the Indian Consulate as defined in clause (d) of sub-section (1) of section 2 of the Citizenship Act, 1955 (57 of 1955); or",
  "Pension payment order",
  "Marriage certificate issued by Registrar of Marriages",
  "Affidavit sworn before a magistrate stating the date of birth",
  "Domicile certificate issued by the Government",
  "Matriculation Marksheet of recognised board",
  "Elector's photo identity card",
  "Photo identity card issued by the Central Government or State Government or Public Sector Undertaking.",
  "Central Government Health Scheme Card",
  "Ex-Servicemen Contributory Health Scheme photo card",
];

const proofField = (name, label) => ({
  name,
  label,
  type: "text",
  required: true,
  readOnly: true,
  defaultValue: PAAM_AADHAAR_PROOF_TEXT,
});

export const PAAM_PROOF_FIELDS = [
  proofField("proofIdentity", "Proof of identity"),
  proofField("proofAddress", "Proof of address"),
  {
    name: "proofDob",
    label: "Proof of DOB",
    type: "select",
    options: PAAM_PROOF_DOB_OPTIONS,
    required: true,
  },
];