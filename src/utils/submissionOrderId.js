/** Human-friendly order label for receipts (display only; Appwrite ref stays canonical). */
export function formatSubmissionOrderId(referenceId) {
  const year = new Date().getFullYear();
  if (!referenceId?.trim()) return `GCS-${year}-PENDING`;
  const compact = referenceId.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  const tail = compact.slice(-8) || compact.slice(0, 8) || "SUBMIT";
  return `GCS-${year}-${tail}`;
}