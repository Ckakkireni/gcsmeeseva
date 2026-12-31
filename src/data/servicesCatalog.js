import { ASSETS } from "./assets";
import { PAN_CORRECTION_DOCUMENT_KEYS, PAN_DOCUMENT_LABELS, PAN_NEW_DOCUMENT_KEYS } from "./panApplicationDocuments";
import { REGISTRATION_DOCUMENT_LABELS } from "./registrationDocumentLabels";

export const HOME_SERVICES = [
  {
    slug: "nsdl-paperless-pan",
    title: "NSDL Paperless PAN",
    image: ASSETS.servicePan,
    description:
      "Instant PAN with Aadhaar e-KYC OTP or Biometric — new applications, corrections and e-Sign facility.",
  },
  {
    slug: "uti-ekyc-pan",
    title: "UTI E-KYC PAN Center",
    image: ASSETS.servicePan,
    description: "Authorized PAN center with e-KYC & e-Sign for new and correction applications across India.",
  },
  {
    slug: "pan-number-find",
    title: "PAN Number Find",
    image: ASSETS.servicePan,
    description: "Find PAN details using Aadhaar — quick and reliable lookup requests.",
  },
  {
    slug: "mobile-dth-recharge",
    title: "Mobile & DTH Recharge",
    image: ASSETS.serviceRecharge,
    description: "Mobile prepaid, postpaid and DTH recharge requests — processed after payment verification.",
  },
  {
    slug: "tax-consultant",
    title: "Tax Consultant Services",
    image: ASSETS.serviceVerify,
    description:
      "GST and income-tax returns, TDS, ESI & PF filings, registrations, licences and MSME support.",
  },
  {
    slug: "document-services",
    title: "Document Services",
    image: ASSETS.serviceDocuments,
    description:
      "Passport, voter ID, PVC printing, PF online, stamps, RC PDF, voter PDF and ration card assistance.",
  },
  {
    slug: "verification-services",
    title: "Verification Services",
    image: ASSETS.serviceVerify,
    description: "Credit report lookup, Aadhaar–PAN linking, GST info and address verification.",
  },
];

export const PACKAGES = [
  {
    id: "distributor",
    title: "Distributor",
    price: "3999",
    popular: false,
    features: [
      "Unlimited Retailers",
      "NSDL E-KYC PAN Card",
      "UTI E-KYC PAN Card",
      "Multi Recharge",
      "PAN Card Find",
      "Email-based service panel & high margin",
      "24/7 Billing",
    ],
  },
  {
    id: "master-distributor",
    title: "Master Distributor",
    price: "5999",
    popular: true,
    features: [
      "Unlimited Distributors",
      "NSDL E-KYC PAN Card",
      "UTI E-KYC PAN Card",
      "Multi Recharge",
      "PAN Card Find",
      "Email-based service panel & high margin",
      "24/7 Billing",
    ],
  },
];

export const SERVICE_FORMS = {
  "nsdl-paperless-pan": {
    title: "NSDL Paperless PAN Request",
    intro: "Submit a new PAN / correction request. Our team will process after verification.",
    fields: [
      { name: "applicationType", label: "Application Type", type: "select", options: ["New PAN", "Correction", "Duplicate"] },
      { name: "fullName", label: "Applicant Full Name", type: "text", required: true },
      { name: "aadhaar", label: "Aadhaar Number", type: "text", required: true },
      { name: "mobile", label: "Mobile Number", type: "tel", required: true },
      { name: "email", label: "Email", type: "email", required: true },
      { name: "ekycMode", label: "e-KYC Mode", type: "select", options: ["OTP", "Biometric"] },
      { name: "remarks", label: "Remarks", type: "textarea" },
    ],
    documents: [...PAN_CORRECTION_DOCUMENT_KEYS],
  },
  "uti-ekyc-pan": {
    title: "UTI E-KYC PAN Request",
    intro: "UTI PAN center application / correction request form.",
    fields: [
      { name: "applicationType", label: "Application Type", type: "select", options: ["New PAN", "Correction"] },
      { name: "fullName", label: "Applicant Full Name", type: "text", required: true },
      { name: "aadhaar", label: "Aadhaar Number", type: "text", required: true },
      { name: "mobile", label: "Mobile Number", type: "tel", required: true },
      { name: "remarks", label: "Remarks", type: "textarea" },
    ],
    documents: [...PAN_CORRECTION_DOCUMENT_KEYS],
  },
  "pan-number-find": {
    title: "PAN Number Find",
    intro: "Request PAN lookup using Aadhaar details.",
    fields: [
      { name: "aadhaar", label: "Aadhaar Number", type: "text", required: true },
      { name: "mobile", label: "Registered Mobile", type: "tel", required: true },
      { name: "purpose", label: "Purpose", type: "select", options: ["Personal", "Business Verification"] },
    ],
    documents: ["aadhar_card"],
  },
  "tax-consultant": {
    title: "Tax Consultant Request",
    intro: "GST returns, income tax, TDS, ESI & PF filings or business registration — tell us what you need.",
    fields: [
      {
        name: "serviceNeeded",
        label: "Service needed",
        type: "select",
        options: ["GST return", "Income tax", "TDS", "ESI & PF filing", "Registration / license", "Other"],
      },
      { name: "fullName", label: "Name / business", type: "text", required: true },
      { name: "mobile", label: "Mobile Number", type: "tel", required: true },
      { name: "email", label: "Email", type: "email" },
      { name: "details", label: "Details", type: "textarea", required: true },
    ],
    documents: ["pan_card", "aadhar_card"],
  },
  "mobile-dth-recharge": {
    title: "Mobile & DTH Recharge Request",
    intro: "Submit recharge details — processed manually after payment verification by email.",
    fields: [
      { name: "serviceType", label: "Service Type", type: "select", options: ["Mobile Prepaid", "Mobile Postpaid", "DTH"] },
      { name: "operator", label: "Operator", type: "select", options: ["Airtel", "Jio", "Vi", "BSNL", "Other"] },
      { name: "subscriberNumber", label: "Mobile / DTH Number", type: "tel", required: true },
      { name: "amount", label: "Amount (INR)", type: "text", required: true },
      { name: "memberId", label: "Member ID", type: "text" },
    ],
    documents: [],
  },
  "document-services": {
    title: "Document Services Request",
    intro: "Passport, RC, Voter ID, Ration card and related document assistance.",
    fields: [
      { name: "documentType", label: "Document Type", type: "select", options: ["Passport Verification", "RC PDF", "Voter ID", "Ration Card", "Other"] },
      { name: "referenceNumber", label: "Reference / Application Number", type: "text" },
      { name: "fullName", label: "Customer Name", type: "text", required: true },
      { name: "mobile", label: "Mobile Number", type: "tel", required: true },
      { name: "details", label: "Details", type: "textarea", required: true },
    ],
    documents: ["aadhar_card", "passport"],
  },
  "verification-services": {
    title: "Verification Services Request",
    intro: "Aadhaar–PAN linking, credit, GST and address verification.",
    fields: [
      { name: "verificationType", label: "Verification Type", type: "select", options: ["Aadhaar-PAN Link", "Credit Report", "GST Info", "Address Lookup"] },
      { name: "fullName", label: "Name", type: "text", required: true },
      { name: "panOrGst", label: "PAN / GSTIN", type: "text" },
      { name: "mobile", label: "Mobile Number", type: "tel", required: true },
      { name: "details", label: "Details", type: "textarea" },
    ],
    documents: ["pan_card", "aadhar_card"],
  },
};

export const DOCUMENT_LABELS = {
  ...PAN_DOCUMENT_LABELS,
  ...REGISTRATION_DOCUMENT_LABELS,
  pan_card: "PAN card",
  aadhar_card: "Aadhar card",
  photo: "Passport-size photo / Pass photo",
  passport: "Passport",
  address_proof: "Address proof",
};