import payment from "./payment.json";

export default payment;

export function formatInr(amount) {
  if (amount === 0) return "₹0 (no charge)";
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

/** Display style used on service forms (Rs. 199.00). */
export function formatRsFeeAmount(amount) {
  const n = Number(amount);
  if (!Number.isFinite(n) || n <= 0) return null;
  return `Rs. ${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** @param {{ amount: number; label?: string } | null | undefined} fee */
export function feeAsideText(fee) {
  if (!fee) return null;
  const rs = formatRsFeeAmount(fee.amount);
  if (rs) return rs;
  if (fee.label?.trim()) return fee.label.trim();
  return "Quote on request";
}

export function getPackagePayment(packageId) {
  return payment.packages[packageId] ?? null;
}

export function getServiceFee(slug, settingsBySlug) {
  const remote = settingsBySlug?.[slug];
  if (remote) return { amount: remote.amount, label: remote.label };
  return payment.serviceFees[slug] ?? null;
}