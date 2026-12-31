function toHex(buffer) {
  return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, "0")).join("");
}

async function hmacSha256Hex(secret, message) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return toHex(sig);
}

function randomNonce() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return toHex(bytes);
}

/**
 * @param {{ submissionId: string; storageFileId: string; expiresAtMs: number; maxBytes: number; secret: string }} p
 */
export async function createUploadToken(p) {
  if (!p.secret?.trim()) throw new Error("Upload authorization is not configured");
  const nonce = randomNonce();
  const payload = [p.submissionId, p.storageFileId, String(p.expiresAtMs), String(p.maxBytes), nonce].join("|");
  const signature = await hmacSha256Hex(p.secret, payload);
  return `${payload}|${signature}`;
}

/**
 * @returns {{ ok: true; submissionId: string; storageFileId: string; expiresAtMs: number; maxBytes: number } | { ok: false; error: string }}
 */
export async function verifyUploadToken(token, secret) {
  if (!token?.trim() || !secret?.trim()) {
    return { ok: false, error: "Invalid upload authorization" };
  }
  const parts = token.trim().split("|");
  if (parts.length !== 6) return { ok: false, error: "Invalid upload authorization" };
  const [submissionId, storageFileId, expiresAtMs, maxBytes, nonce, signature] = parts;
  const payload = [submissionId, storageFileId, expiresAtMs, maxBytes, nonce].join("|");
  const expected = await hmacSha256Hex(secret, payload);
  if (expected !== signature) return { ok: false, error: "Invalid upload authorization" };
  const exp = Number(expiresAtMs);
  const max = Number(maxBytes);
  if (!Number.isFinite(exp) || Date.now() > exp) return { ok: false, error: "Upload authorization expired" };
  if (!Number.isFinite(max) || max <= 0) return { ok: false, error: "Invalid upload authorization" };
  return { ok: true, submissionId, storageFileId, expiresAtMs: exp, maxBytes: max };
}

export const DEFAULT_CHUNK_BYTES = 2 * 1024 * 1024;