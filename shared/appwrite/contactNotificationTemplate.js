/**
 * Administrator email for plaintext contact form (includes customer message).
 * @param {{
 *   enquiryId: string;
 *   createdAtIso: string;
 *   name: string;
 *   email: string;
 *   phone?: string;
 *   subject?: string;
 *   message: string;
 *   timezone?: string;
 * }} p
 */
export function formatContactEmailSubject(p) {
  const topic = (p.subject || "General enquiry").trim().slice(0, 80);
  return `GCS MeeSeva – New Order Received – (Contact – ${topic}) – ${p.enquiryId}`;
}

export function formatContactEmailBody(p) {
  const tz = p.timezone || "Asia/Kolkata";
  const submitted = formatInTimezone(p.createdAtIso, tz);
  return `Dear Administrator,

A new message was submitted through the public Contact page.

Reference: ${p.enquiryId}
Submitted: ${submitted}

Name: ${p.name}
Email: ${p.email}
Phone: ${p.phone?.trim() ? p.phone.trim() : "—"}
Subject: ${p.subject?.trim() ? p.subject.trim() : "—"}

Message:
${p.message}

—
GCS MeeSeva automated contact notification`;
}

function formatInTimezone(iso, timeZone) {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function contactMessageId(enquiryId) {
  return `gcs-contact-${enquiryId}`;
}