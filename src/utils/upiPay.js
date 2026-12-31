/**
 * Build a UPI deep link for QR / intent (PhonePe, GPay, Paytm, etc.).
 * @see NPCI UPI URI spec (pa, pn, am, cu, tn)
 */
export function buildUpiPayUri({ pa, pn, am, cu = "INR", tn = "" }) {
  if (!pa?.trim()) throw new Error("UPI payee address (pa) is required.");
  const params = new URLSearchParams();
  params.set("pa", pa.trim());
  if (pn?.trim()) params.set("pn", pn.trim());
  const amount = Number(am);
  if (Number.isFinite(amount) && amount > 0) {
    params.set("am", amount.toFixed(2));
  }
  params.set("cu", cu);
  const note = String(tn || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
  if (note) params.set("tn", note);
  return `upi://pay?${params.toString()}`;
}

/** UPI transaction note (max 80 chars). Format: `Service name -- reference`. */
export function buildUpiPaymentNote(serviceName, referenceId) {
  const name = String(serviceName || "GCS service")
    .replace(/\s+/g, " ")
    .trim();
  const ref = String(referenceId || "")
    .replace(/\s+/g, " ")
    .trim();
  if (!ref) return name.slice(0, 80);
  return `${name} -- ${ref}`.slice(0, 80);
}