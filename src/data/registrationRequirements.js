/** Document checklists from GCS office requirements (shown in service aside + upload labels). */

export const REQUIREMENT_CHECKLISTS = {
  "passport-application": {
    title: "Passport documents",
    items: [
      "Aadhar",
      "SSC Certificate / Birth certificate",
      "Place of birth, district and state",
      "Mother name, father name",
      "Spouse name (if married)",
      "Present address and permanent address",
      "Mail ID and mobile number",
      "Education qualification",
      "Parents worked in government organisation? (if applicable)",
      "Nearest police station",
      "Employment type and marital status",
      "Emergency contact name, mobile and address",
    ],
  },
  "hindu-marriage-registration": {
    title: "Hindu marriage registration",
    items: [
      "Bride & groom Aadhaar cards",
      "Bride & groom SSC memo / age proof",
      "Marriage wedding card",
      "3 marriage photos",
      "3 witness Aadhaar cards",
    ],
  },
  "kalyana-laxmi": {
    title: "Kalyana Laxmi details",
    items: [
      "Boy: Aadhaar card, pass photo, SSC memo",
      "Girl: Pelli card, Aadhaar card, pass photo, SSC memo, income certificate",
      "Pelli photos — 2",
      "Marriage certificate",
      "Girl's mother: Aadhaar card and bank passbook",
    ],
  },
  "nri-pan-card": {
    title: "NRI PAN card required documents",
    items: [
      "Driving licence",
      "Latest bank statement (only 1 or 2 pages)",
      "Passport",
      "OCI card",
      "Family member's Aadhaar card (with same surname)",
    ],
  },
  "firm-registration": {
    title: "Firm registration",
    items: [
      "All partners details required",
      "Aadhaar cards",
      "PAN cards",
      "Cell numbers and mail IDs",
      "Full address",
      "Current bill",
      "Rental agreement",
      "If own premises: property tax bill",
      "Business full name",
      "Passport-size photos",
    ],
  },
  "gst-registration": {
    title: "GST required details",
    items: [
      "Aadhaar card",
      "PAN card",
      "Cell number and mail ID",
      "Current bill",
      "Rental agreement",
      "Pass photo",
      "Shop photo",
      "Shop name and full address",
      "Bank name, account number and branch / IFSC (for GST)",
    ],
  },
  "gst-enrollment": {
    title: "GST required details",
    items: [
      "Aadhaar card",
      "PAN card",
      "Cell number and mail ID",
      "Current bill",
      "Rental agreement",
      "Pass photo",
      "Shop photo",
      "Shop name and full address",
      "Bank name, account number and branch / IFSC (for GST)",
    ],
  },
  "labour-license": {
    title: "Labour licence required details",
    items: [
      "Aadhaar card",
      "PAN card",
      "Cell number and mail ID",
      "Current bill",
      "Rental agreement",
      "Pass photo",
      "Shop photo with Telugu name board",
      "Shop name",
      "Full address",
    ],
  },
  "trade-license": {
    title: "Trade licence",
    items: [
      "Aadhaar card",
      "Cell number and mail ID",
      "Current bill",
      "Shop photo",
      "Shop name and full address",
      "Property tax number",
      "Rental agreement",
      "Shop size (sq. ft.)",
    ],
  },
  "food-license": {
    title: "Food licence required details",
    items: [
      "Aadhaar card",
      "PAN card",
      "Cell number and mail ID",
      "Current bill",
      "Rental agreement",
      "Pass photo",
      "Shop photo",
      "Shop name",
      "Full address",
    ],
  },
  "ssi-msme-registration": {
    title: "Udyam registration",
    items: [
      "Aadhaar card",
      "PAN card",
      "Cell number",
      "E-mail ID",
      "Shop name",
      "Shop address",
      "Shop location (live location)",
      "Bank name, account number and IFSC code",
      "Caste",
    ],
  },
};

/** Standard upload groups per service slug */
export const REQUIREMENT_DOCUMENT_KEYS = {
  "passport-application": ["aadhar_card", "ssc_or_birth_certificate"],
  "hindu-marriage-registration": [
    "bride_aadhar",
    "groom_aadhar",
    "bride_ssc_memo",
    "groom_ssc_memo",
    "marriage_wedding_card",
    "marriage_photos",
    "witness_aadhar",
  ],
  "kalyana-laxmi": [
    "boy_aadhar",
    "boy_photo",
    "boy_ssc_memo",
    "girl_pelli_card",
    "girl_aadhar",
    "girl_photo",
    "girl_ssc_memo",
    "girl_income_certificate",
    "pelli_photos",
    "marriage_certificate",
    "girl_mother_aadhar",
    "girl_mother_bank_passbook",
  ],
  "nri-pan-card": [
    "driving_licence",
    "bank_statement",
    "passport",
    "oci_card",
    "family_aadhar_same_surname",
  ],
  "firm-registration": [
    "aadhar_card",
    "pan_card",
    "current_bill",
    "rental_agreement",
    "property_tax_bill",
    "photo",
  ],
  "gst-registration": [
    "aadhar_card",
    "pan_card",
    "current_bill",
    "rental_agreement",
    "photo",
    "shop_photo",
  ],
  "gst-enrollment": [
    "aadhar_card",
    "pan_card",
    "current_bill",
    "rental_agreement",
    "photo",
    "shop_photo",
  ],
  "labour-license": ["aadhar_card", "pan_card", "current_bill", "rental_agreement", "photo", "shop_photo_labour"],
  "trade-license": ["aadhar_card", "current_bill", "shop_photo", "rental_agreement"],
  "food-license": ["aadhar_card", "pan_card", "current_bill", "rental_agreement", "photo", "shop_photo"],
  "ssi-msme-registration": ["aadhar_card", "pan_card"],
};

export function requirementChecklistFor(slug) {
  return REQUIREMENT_CHECKLISTS[slug] ?? null;
}

export function requirementDocumentsFor(slug) {
  return REQUIREMENT_DOCUMENT_KEYS[slug] ?? null;
}