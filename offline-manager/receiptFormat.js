const SENSITIVE_KEYS = /^(aadhaar|pan|existingpan|passport|mobile|agentmobile|customermobile|email|otp)$/i;

/** @param {number} bytes */
export function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** @param {string} key */
export function fieldLabelForKey(key) {
  const spaced = String(key)
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/_/g, " ")
    .toLowerCase();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

/**
 * @param {string} name
 * @param {string} value
 */
export function maskFieldValue(name, value) {
  const raw = String(value ?? "").trim();
  if (!raw) return "";
  const key = String(name).toLowerCase();
  if (!SENSITIVE_KEYS.test(key)) return raw;

  if (key.includes("email") && raw.includes("@")) {
    const [local, domain] = raw.split("@");
    const head = local.slice(0, 1) || "*";
    return `${head}***@${domain}`;
  }

  const digits = raw.replace(/\D/g, "");
  if (digits.length >= 8) {
    const start = digits.slice(0, 2);
    const end = digits.slice(-2);
    return `${start}${"*".repeat(Math.max(4, digits.length - 4))}${end}`;
  }

  if (raw.length > 4) {
    return `${raw.slice(0, 2)}${"*".repeat(raw.length - 3)}${raw.slice(-1)}`;
  }
  return raw;
}

/**
 * @param {Record<string, string>} fields
 * @returns {Array<{ label: string, value: string, raw: string }>}
 */
export function buildFieldRows(fields) {
  return Object.entries(fields ?? {})
    .filter(([, v]) => String(v ?? "").trim() !== "")
    .map(([name, value]) => {
      const raw = String(value);
      return {
        label: fieldLabelForKey(name),
        value: maskFieldValue(name, raw),
        raw,
      };
    });
}