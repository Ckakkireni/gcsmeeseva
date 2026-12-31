import { jsPDF } from "jspdf";
import { COMPANY } from "../data/company";

async function fileToDataUrl(file) {
  if (!file || !file.type.startsWith("image/")) return null;
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function imageFormat(dataUrl) {
  if (dataUrl.includes("image/png")) return "PNG";
  if (dataUrl.includes("image/webp")) return "WEBP";
  return "JPEG";
}

function line(doc, label, value, x, y, width) {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text(label, x, y);
  doc.setFont("helvetica", "normal");
  const text = String(value || "—").toUpperCase();
  const lines = doc.splitTextToSize(text, width - 2);
  doc.rect(x, y + 1.5, width, Math.max(7, lines.length * 3.8 + 2));
  doc.text(lines, x + 1, y + 5.5);
  return y + Math.max(9, lines.length * 3.8 + 5);
}

export function formatApplicationDate(d = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
}

function parentNameOnCard(fields) {
  if (fields.parentOnCard === "Mother") {
    return [fields.motherFirst, fields.motherMiddle, fields.motherLast].filter(Boolean).join(" ");
  }
  return [fields.fatherFirst, fields.fatherMiddle, fields.fatherLast].filter(Boolean).join(" ");
}

/** Client-side Form 49A–style preview PDF (not an official NSDL filing). */
export async function generatePanApplicationPdf({ fields, photoFile, signatureFile, applicationDate }) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const margin = 12;
  const colW = 88;
  const photoX = 152;
  const photoY = 18;

  const photoDataUrl = photoFile ? await fileToDataUrl(photoFile) : null;
  const signatureDataUrl = signatureFile ? await fileToDataUrl(signatureFile) : null;

  doc.setDrawColor(40, 80, 120);
  doc.setLineWidth(0.4);
  doc.rect(margin, 10, 186, 277);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(20, 50, 90);
  doc.text("Application for Allotment of Permanent Account Number", margin + 2, 17);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("Form 49A — filled preview (for verification before submit)", margin + 2, 22);
  doc.setFontSize(8);
  doc.setTextColor(80, 80, 80);
  doc.text(`${COMPANY.shortName} · ${COMPANY.phone} · Not an official NSDL receipt`, margin + 2, 27);

  doc.rect(photoX, photoY, 38, 48);
  doc.setFontSize(7);
  doc.text("Photograph", photoX + 8, photoY + 25);
  if (photoDataUrl) {
    try {
      doc.addImage(photoDataUrl, imageFormat(photoDataUrl), photoX + 1, photoY + 1, 36, 46);
    } catch {
      /* unsupported image format in PDF engine */
    }
  }

  let y = 34;
  y = line(doc, "Category", "Individual", margin + 2, y, 55);
  y = line(doc, "Application date", applicationDate, margin + 60, y - 9, 55);
  y += 2;
  y = line(doc, "Name as on PAN card", fields.nameOnCard, margin + 2, y, colW);
  y = line(doc, "First / Middle / Surname", [fields.firstName, fields.middleName, fields.surname].filter(Boolean).join(" "), margin + 2, y, colW);
  y = line(doc, "Date of birth", fields.dob, margin + 2, y, 42);
  y = line(doc, "Gender", fields.gender, margin + 48, y - 9, 42);
  y += 2;
  y = line(doc, "Aadhaar number", fields.aadhaar, margin + 2, y, colW);
  y = line(doc, "Name as per Aadhaar", fields.nameOnAadhaar, margin + 2, y, colW);
  y = line(doc, "Father's / Mother's name on card", parentNameOnCard(fields), margin + 2, y, colW);

  doc.addPage();
  y = 16;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Contact & address", margin + 2, y);
  y += 6;
  y = line(doc, "Email", fields.email, margin + 2, y, colW);
  y = line(doc, "Mobile", fields.mobile, margin + 2, y, colW);
  y = line(doc, "Address line 1", fields.addressLine1, margin + 2, y, colW);
  y = line(doc, "Address line 2", fields.addressLine2, margin + 2, y, colW);
  y = line(doc, "Road / Street / PO", fields.addressLine3, margin + 2, y, colW);
  y = line(doc, "Area / Locality", fields.addressLine4, margin + 2, y, colW);
  y = line(doc, "City / District", fields.city, margin + 2, y, 42);
  y = line(doc, "State", fields.state, margin + 48, y - 9, 42);
  y += 2;
  y = line(doc, "Country", fields.country, margin + 2, y, 42);
  y = line(doc, "Pincode", fields.pincode, margin + 48, y - 9, 42);

  y += 4;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Proofs declared", margin + 2, y);
  y += 6;
  y = line(doc, "Proof of identity", fields.proofIdentity, margin + 2, y, colW);
  y = line(doc, "Proof of address", fields.proofAddress, margin + 2, y, colW);
  y = line(doc, "Proof of date of birth", fields.proofDob, margin + 2, y, colW);

  doc.rect(margin + 2, y + 4, 90, 22);
  doc.setFontSize(7);
  doc.text("Applicant signature", margin + 4, y + 8);
  if (signatureDataUrl) {
    try {
      doc.addImage(signatureDataUrl, imageFormat(signatureDataUrl), margin + 4, y + 9, 82, 14);
    } catch {
      /* unsupported image format in PDF engine */
    }
  }

  doc.setFontSize(7);
  doc.setTextColor(100, 100, 100);
  doc.text(
    "Verify all details match Aadhaar and supporting documents. Processing is typically 3–7 working days after payment & submission.",
    margin + 2,
    270,
  );

  return doc.output("blob");
}

/** Form CSF–style correction preview PDF. */
export async function generatePanCorrectionPdf({ fields, photoFile, signatureFile, applicationDate }) {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const margin = 12;
  const colW = 88;
  const photoX = 152;
  const photoY = 18;

  const photoDataUrl = photoFile ? await fileToDataUrl(photoFile) : null;
  const signatureDataUrl = signatureFile ? await fileToDataUrl(signatureFile) : null;

  doc.setDrawColor(40, 80, 120);
  doc.rect(margin, 10, 186, 277);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(20, 50, 90);
  doc.text("Request for Correction in PAN (Form CSF) — Preview", margin + 2, 17);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(80, 80, 80);
  doc.text(`${COMPANY.shortName} · ${COMPANY.phone} · Verification copy only`, margin + 2, 22);

  doc.rect(photoX, photoY, 38, 48);
  doc.setFontSize(7);
  doc.text("Photograph", photoX + 8, photoY + 25);
  if (photoDataUrl) {
    try {
      doc.addImage(photoDataUrl, imageFormat(photoDataUrl), photoX + 1, photoY + 1, 36, 46);
    } catch {
      /* skip */
    }
  }

  let y = 30;
  y = line(doc, "Application date", applicationDate, margin + 2, y, colW);
  y = line(doc, "Existing PAN", fields.existingPan, margin + 2, y, colW);
  y = line(doc, "Corrections requested", fields.changeFields, margin + 2, y, colW);
  y = line(doc, "Name as on PAN card", fields.nameOnCard, margin + 2, y, colW);
  y = line(doc, "First / Middle / Last", [fields.firstName, fields.middleName, fields.lastName].filter(Boolean).join(" "), margin + 2, y, colW);
  y = line(doc, "Date of birth", fields.dob, margin + 2, y, 42);
  y = line(doc, "Gender", fields.gender, margin + 48, y - 9, 42);
  y += 2;
  y = line(doc, "Aadhaar", fields.aadhaar, margin + 2, y, colW);
  y = line(doc, "Name as per Aadhaar", fields.nameOnAadhaar, margin + 2, y, colW);

  doc.addPage();
  y = 16;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Contact & address", margin + 2, y);
  y += 6;
  y = line(doc, "Email", fields.email, margin + 2, y, colW);
  y = line(doc, "Mobile", fields.mobile, margin + 2, y, colW);
  y = line(doc, "Address", [
    fields.addressLine1,
    fields.addressLine2,
    fields.addressLine3,
    fields.addressLine4,
    fields.city,
    fields.state,
    fields.country,
    fields.pincode,
  ]
    .filter(Boolean)
    .join(", "), margin + 2, y, colW);

  y += 4;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Proofs declared", margin + 2, y);
  y += 6;
  y = line(doc, "Proof of identity", fields.proofIdentity, margin + 2, y, colW);
  y = line(doc, "Proof of address", fields.proofAddress, margin + 2, y, colW);
  y = line(doc, "Proof of date of birth", fields.proofDob, margin + 2, y, colW);

  doc.rect(margin + 2, y + 4, 90, 22);
  doc.setFontSize(7);
  doc.text("Applicant signature", margin + 4, y + 8);
  if (signatureDataUrl) {
    try {
      doc.addImage(signatureDataUrl, imageFormat(signatureDataUrl), margin + 4, y + 9, 82, 14);
    } catch {
      /* skip */
    }
  }

  return doc.output("blob");
}