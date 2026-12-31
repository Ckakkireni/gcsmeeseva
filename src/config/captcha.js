import { LOCALHOST_CAPTCHA_BYPASS_TOKEN } from "../../shared/captcha/localhostBypass.js";

export { LOCALHOST_CAPTCHA_BYPASS_TOKEN };

/** True when local Vite dev may skip the hCaptcha widget (never on production builds). */
export function isLocalhostCaptchaBypassEnabled() {
  if (!import.meta.env.DEV) return false;
  if (import.meta.env.VITE_HCAPTCHA_BYPASS_LOCALHOST !== "true") return false;
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
}