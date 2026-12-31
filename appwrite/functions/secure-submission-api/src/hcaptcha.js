import {
  isLocalhostBypassToken,
} from "../../../../shared/captcha/localhostBypass.js";

export async function verifyHcaptcha(token, secret) {
  if (
    process.env.HCAPTCHA_BYPASS_LOCALHOST === "true" &&
    isLocalhostBypassToken(token)
  ) {
    return { ok: true };
  }
  if (!secret?.trim()) {
    return { ok: false, error: "Captcha verification is not configured" };
  }
  if (!token?.trim()) {
    return { ok: false, error: "Complete the security check before submitting" };
  }
  const body = new URLSearchParams({ secret, response: token });
  const res = await fetch("https://api.hcaptcha.com/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  const data = await res.json().catch(() => ({}));
  if (!data.success) {
    return { ok: false, error: "Security check failed. Please try again." };
  }
  return { ok: true };
}