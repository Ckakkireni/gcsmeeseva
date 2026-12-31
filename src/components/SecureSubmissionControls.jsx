import { useEffect } from "react";
import HCaptchaWidget from "./HCaptchaWidget";
import { uploadLimits } from "../config/uploadLimits.js";
import {
  isLocalhostCaptchaBypassEnabled,
  LOCALHOST_CAPTCHA_BYPASS_TOKEN,
} from "../config/captcha.js";

const PRIVACY_TEXT =
  "I understand that my identity documents and form details will be encrypted in this browser before upload. " +
  `Encrypted files are stored temporarily (up to ${uploadLimits.retentionDays} days) for GCS processing, then deleted per our retention policy.`;

export default function SecureSubmissionControls({
  privacyAccepted,
  onPrivacyChange,
  captchaToken,
  onCaptchaToken,
  disabled = false,
  progressPhase = "",
}) {
  const siteKey = import.meta.env.VITE_HCAPTCHA_SITE_KEY ?? "";
  const localhostBypass = isLocalhostCaptchaBypassEnabled();

  useEffect(() => {
    if (localhostBypass) {
      onCaptchaToken(LOCALHOST_CAPTCHA_BYPASS_TOKEN);
    }
  }, [localhostBypass, onCaptchaToken]);

  return (
    <div className="secure-submit-controls">
      <p className="service-info-banner">
        Documents are encrypted in your browser before upload. Only GCS can decrypt them using the offline Secure
        Document Manager. Maximum {uploadLimits.maxFileCount} files,{" "}
        {(uploadLimits.maxTotalOriginalBytes / (1024 * 1024)).toFixed(0)} MB combined.
      </p>
      <label className="ekyc-consent">
        <input
          type="checkbox"
          checked={privacyAccepted}
          disabled={disabled}
          onChange={(e) => onPrivacyChange(e.target.checked)}
        />
        <span>{PRIVACY_TEXT}</span>
      </label>
      {localhostBypass ? (
        <p className="service-info-banner small" role="status">
          Local development: hCaptcha skipped on localhost. Use a real captcha on Vercel production.
        </p>
      ) : (
        <HCaptchaWidget siteKey={siteKey} onToken={onCaptchaToken} />
      )}
      {privacyAccepted && !localhostBypass && siteKey && !captchaToken ? (
        <p className="muted small">Complete the security check above before submitting.</p>
      ) : null}
      {progressPhase ? (
        <p className="muted small" role="status">
          {progressPhase === "encrypting" && "Encrypting your submission…"}
          {progressPhase === "authorizing" && "Requesting secure upload authorization…"}
          {progressPhase.startsWith("uploading") && "Uploading encrypted package…"}
          {progressPhase === "finalizing" && "Finalizing submission…"}
        </p>
      ) : null}
    </div>
  );
}