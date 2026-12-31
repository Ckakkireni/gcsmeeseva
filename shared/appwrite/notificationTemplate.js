/**
 * Metadata-only administrator notification (no customer PII).
 * @param {{
 *   submissionId: string;
 *   serviceName?: string;
 *   submittedAtIso: string;
 *   encryptedFileSize: number;
 *   expiresAtIso: string;
 *   dashboardUrl: string;
 *   timezone?: string;
 * }} p
 */
export function formatServiceLabelForSubject(serviceName) {
  const label = String(serviceName ?? "")
    .replace(/[\r\n]+/g, " ")
    .trim()
    .slice(0, 96);
  return label || "Service application";
}

export function formatNotificationSubject(p) {
  const service = formatServiceLabelForSubject(p.serviceName);
  return `GCS MeeSeva – New Order Received – (${service}) – ${p.submissionId}`;
}

export function formatNotificationBody(p) {
  const tz = p.timezone || "Asia/Kolkata";
  const submitted = formatInTimezone(p.submittedAtIso, tz);
  const expires = formatInTimezone(p.expiresAtIso, tz);
  const sizeMb = (p.encryptedFileSize / (1024 * 1024)).toFixed(2);

  return `Dear Administrator,

A new customer application has been successfully submitted through the GCS MeeSeva website.

Order Reference: ${p.submissionId}
Service / request type: ${formatServiceLabelForSubject(p.serviceName)}
Submitted On: ${submitted}
Encrypted Submission Size: ${sizeMb} MB
Order Status: New Submission
Expiration Date: ${expires}

Please log in to the GCS MeeSeva Administrator Dashboard to download and process the application.

Administrator Dashboard:
${p.dashboardUrl}

The submitted documents are securely encrypted and stored temporarily in private storage.

Please process the application before the retention period expires.

Regards,
GCS MeeSeva
Automated Notification System`;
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

export function deterministicMessageId(submissionId) {
  return `gcs-submission-${submissionId}`;
}