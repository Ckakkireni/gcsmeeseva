/** Parse admin-safe metadata stored on submission documents (no PII values). */

export function parseAttachmentSummary(raw) {
  if (!raw?.trim()) return [];
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list)
      ? list.filter((x) => x && typeof x.docKey === "string" && typeof x.originalName === "string")
      : [];
  } catch {
    return [];
  }
}

export function parseFormFieldsMeta(raw) {
  if (!raw?.trim()) return [];
  try {
    const list = JSON.parse(raw);
    return Array.isArray(list)
      ? list.filter((x) => x && typeof x.name === "string")
      : [];
  } catch {
    return [];
  }
}

export function humanizeFieldLabel(name) {
  return String(name)
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}