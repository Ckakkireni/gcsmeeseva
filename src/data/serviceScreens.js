/** Dashboard service screen layout metadata (GCS member portal). */

import {
  PAN_CORRECTION_DOCUMENTS_ASIDE,
  PAN_NEW_DOCUMENTS_ASIDE,
} from "./panApplicationDocuments.js";
import { requirementChecklistFor } from "./registrationRequirements.js";

const PAY_NOTE =
  "Requests are emailed to our team. Complete UPI payment and share the screenshot on WhatsApp after you submit.";

export const SERVICE_SCREENS = {
  "uti-pan-apply": {
    banner: "UTI PAN SERVICE",
    subtitle: "UTIITSL e-KYC PAN application — service fee on this page. Details are emailed for processing.",
    submitLabel: "Submit application",
    aside: {
      title: "Before you start",
      steps: [`Documents: ${PAN_NEW_DOCUMENTS_ASIDE}`, "Enter applicant details exactly as on Aadhaar", PAY_NOTE],
    },
  },
  "nsdl-ekyc-pan": {
    variant: "ekyc-pan",
    banner: "NSDL PAN SERVICE",
    subtitle: "NSDL e-KYC / e-Sign PAN — Rs. 299 service fee. Choose mode and applicant details; we process after email receipt.",
    feeLabel: "Rs. 299.00",
    submitLabel: "Submit application",
    consent: true,
    topFields: ["appMode", "appType", "panCardType"],
    aside: {
      title: "Before you start",
      fee: "Rs. 299.00",
      steps: [
        "Service fee: Rs. 299 (pay after submit; share UPI screenshot on WhatsApp)",
        "Select application mode, type and card format",
        `Documents: ${PAN_NEW_DOCUMENTS_ASIDE}`,
        `Correction applications: ${PAN_CORRECTION_DOCUMENTS_ASIDE}`,
        PAY_NOTE,
      ],
    },
  },
  "track-pan": {
    subtitle: "Track PAN status with acknowledgement or order reference.",
    badge: "Track",
    submitLabel: "Submit application",
    aside: {
      title: "Quick guide",
      steps: ["Enter ack / order ID from SMS or receipt", "We email you status updates", PAY_NOTE],
    },
  },
  "gst-registration": {
    banner: "GST REGISTRATION",
    subtitle: "New GST registration — service fee on this page. Details and documents as per checklist.",
    badge: "New",
    feeLabel: "Rs. 2,999.00",
    submitLabel: "Submit application",
  },
  "pan-find-aadhaar": {
    variant: "lookup",
    subtitle: "Find linked PAN from Aadhaar — charge applies when the lookup is processed.",
    focusFields: ["aadhaar"],
    submitLabel: "Submit application",
    aside: {
      title: "Before you start",
      steps: ["Check 12-digit Aadhaar", "Keep payment ready for service charge", "We email the result to you"],
    },
  },
  "pan-detail": {
    variant: "lookup",
    subtitle: "PAN detail lookup by PAN number.",
    focusFields: ["pan"],
    submitLabel: "Submit application",
    aside: {
      title: "Before you start",
      steps: ["Enter valid 10-character PAN", "Service charge on successful lookup", "Result shared by email / phone"],
    },
  },
  "pan-by-mobile": {
    variant: "lookup",
    subtitle: "Find PAN profile data from a registered mobile number.",
    focusFields: ["mobile"],
    submitLabel: "Submit application",
    aside: {
      title: "Before you start",
      steps: ["Use the PAN-linked mobile number", "Charge applies per successful request", "PAN, name and DOB when available"],
    },
  },
  "rc-pdf-request": {
    variant: "generate",
    subtitle: "Vehicle RC PDF in PVC or A4 format.",
    charge: "Rs. 39.00",
    submitLabel: "Submit application",
    aside: {
      title: "Before you start",
      steps: ["Enter RC number exactly as on RC", "Choose PVC or A4 format", "PDF delivered after processing"],
    },
  },
  "dl-request": {
    variant: "tabs",
    subtitle: "Driving licence PDF — manual processing or instant where available.",
    badge: "DL service",
    tabField: "mode",
    tabs: [
      { value: "DL Manual", label: "DL manual", charge: "Rs. 29.00" },
      { value: "DL Instant", label: "DL instant", charge: "Rs. 39.00" },
    ],
    aside: {
      title: "Before you start",
      steps: ["Exact DL number, DOB and state", "Pick manual or instant mode", "Track status via our team"],
    },
  },
  "voter-pdf": {
    variant: "generate",
    subtitle: "Voter ID PDF with format and language options.",
    charge: "Rs. 39.00",
    submitLabel: "Submit application",
    uploadHighlight: true,
    aside: {
      title: "Quick guide",
      steps: ["Enter exact EPIC number", "Photo optional but recommended", "PDF after verification"],
    },
  },
  "voter-link": {
    subtitle: "Link voter ID with mobile number.",
    submitLabel: "Submit application",
    aside: { title: "Quick guide", steps: ["EPIC and mobile to link", "OTP may be required offline", PAY_NOTE] },
  },
  "epan-copy": {
    variant: "epan",
    banner: "E PAN CARD COPY",
    subtitle: "E-PAN copy with photo and signature for printing.",
    badge: "E-PAN",
    fetchCharge: "Rs. 25.00",
    printCharge: "Rs. 45.00",
    aside: {
      title: "How it works",
      steps: ["Fetch details emails your PAN request", "Upload photo & signature", "Print card submits the full job"],
    },
  },
  "ap-rice-card": {
    variant: "ration",
    banner: "RATION CARD",
    subtitle: "Andhra Pradesh ration card — OTP steps are emailed for our team to process your request.",
    steps: [
      { title: "Send Aadhaar OTP", hint: "Use ration card number and Aadhaar; we process OTP with your details." },
      { title: "Verify OTP", hint: "Submit OTP and print format after you receive it on the customer mobile." },
    ],
    submitOtpLabel: "Submit application",
    verifyLabel: "Submit application",
  },
  "tg-rice-card": {
    variant: "ration",
    banner: "TG RICE CARD",
    subtitle: "Telangana rice card — OTP request emailed to our team.",
    steps: [
      { title: "Send OTP", hint: "Ration card number and Aadhaar required." },
      { title: "Verify OTP", hint: "Enter OTP from customer mobile when received." },
    ],
    submitOtpLabel: "Submit application",
    verifyLabel: "Submit application",
  },
  "mobile-recharge": {
    variant: "recharge",
    subtitle: "Mobile recharge — processed after payment verification.",
    submitLabel: "Submit application",
    aside: { title: "Note", steps: ["Enter correct operator and number", "Pay via UPI then WhatsApp screenshot", "Recharge after confirmation"] },
  },
  "dth-recharge": {
    variant: "recharge",
    subtitle: "DTH recharge request.",
    submitLabel: "Submit application",
    aside: { title: "Note", steps: ["Customer / VC number must match operator", PAY_NOTE] },
  },
  "aadhaar-pvc": {
    banner: "AADHAAR PVC",
    subtitle: "PVC print from password-protected Aadhaar PDF.",
    submitLabel: "Submit application",
    uploadHighlight: true,
  },
  "passport-verification": {
    subtitle: "Passport verification request.",
    submitLabel: "Submit application",
  },
  "find-address": {
    variant: "lookup",
    charge: "Rs. 39.00",
    focusFields: ["mobile"],
    submitLabel: "Submit application",
    subtitle: "Address lookup by mobile number.",
    badge: "Lookup",
  },
  "credit-report": {
    variant: "credit-report",
    submitLabel: "Submit application",
    subtitle:
      "Choose the bureau, confirm lookup mode, and generate the report PDF with consent submitted as Y automatically.",
    aside: {
      title: "Before you submit",
      steps: [
        "Pick the correct bureau and verify the service charge",
        "Enter name and ID exactly as on bureau records",
        PAY_NOTE,
      ],
    },
  },
  "mobile-data": {
    variant: "lookup",
    focusFields: ["mobile"],
    submitLabel: "Submit application",
    subtitle: "Mobile number information request.",
    badge: "Data",
    charge: "Rs. 39.00",
  },
  "gst-info": {
    submitLabel: "Submit application",
    subtitle: "GSTIN lookup — data and optional PDF.",
  },
  "passport-application": {
    badge: "Citizen",
    submitLabel: "Submit application",
  },
  "hindu-marriage-registration": {
    submitLabel: "Submit application",
  },
  "kalyana-laxmi": {
    submitLabel: "Submit application",
  },
  "nri-pan-card": {
    banner: "NRI PAN",
    submitLabel: "Submit application",
  },
  "firm-registration": {},
  "gst-enrollment": {},
  "labour-license": {},
  "trade-license": {},
  "food-license": {},
  "ssi-msme-registration": {},
};

export function getServiceScreen(slug) {
  const base = {
    subtitle: "Complete the form and submit — our team will process your request by email.",
    submitLabel: "Submit application",
    aside: { title: "Help", steps: [PAY_NOTE, "Call or WhatsApp us for urgent requests."] },
    ...SERVICE_SCREENS[slug],
  };
  const checklist = requirementChecklistFor(slug);
  if (checklist) {
    const customAside = SERVICE_SCREENS[slug]?.aside;
    const steps = [...checklist.items, PAY_NOTE];
    if (customAside?.fee) {
      base.feeLabel = customAside.fee;
    }
    base.aside = {
      title: checklist.title,
      steps,
      ...(customAside?.fee ? { fee: customAside.fee } : {}),
    };
  }
  return base;
}