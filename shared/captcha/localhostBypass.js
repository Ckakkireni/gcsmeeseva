/** Dev-only token when hCaptcha cannot run on localhost (hostname not in hCaptcha site list). */
export const LOCALHOST_CAPTCHA_BYPASS_TOKEN = "gcs-localhost-dev-bypass-v1";

export function isLocalhostBypassToken(token) {
  return token === LOCALHOST_CAPTCHA_BYPASS_TOKEN;
}