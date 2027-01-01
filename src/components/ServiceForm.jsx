import { useState } from "react";
import FormField from "./FormField";
import ServiceDocumentsPanel from "./ServiceDocumentsPanel.jsx";
import FormSuccessPanel from "./FormSuccessPanel";
import {
  PAN_CORRECTION_DOCUMENT_KEYS,
  PAN_NEW_DOCUMENT_KEYS,
  validatePanApplicationDocuments,
} from "../data/panApplicationDocuments";
import { useFormEmailSubmit } from "../hooks/useFormEmailSubmit";
import { isLocalhostCaptchaBypassEnabled } from "../config/captcha.js";
import { requiredDocumentFieldErrors } from "../utils/serviceDocumentValidation.js";
import { evaluateSecureSubmitReadiness, secureSubmitHint } from "../utils/secureSubmitReadiness.js";
import ConfidentialSubmissionNotice from "./ConfidentialSubmissionNotice";
import SecureSubmissionControls from "./SecureSubmissionControls";
import { isAppwriteConfigured } from "../services/appwrite/config.js";

export default function ServiceForm({ slug, formType, config }) {
  const docKeys = config.documents ?? [];
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const {
    fields,
    update,
    docs,
    docErrors,
    addFiles,
    removeFile,
    status,
    error,
    setError,
    setDocErrors,
    submit,
    validateRequired,
    secureOpen,
    secureReferenceId,
    progressPhase,
    additionalDocuments,
  } = useFormEmailSubmit({
      formType,
      fieldDefs: config.fields,
      docKeys,
      slug,
      context: "public",
    });

  const panNewSet = [...PAN_NEW_DOCUMENT_KEYS].sort().join(",");
  const panCorrSet = [...PAN_CORRECTION_DOCUMENT_KEYS].sort().join(",");
  const docSet = [...docKeys].sort().join(",");
  const needsExistingPan = /Correction|Duplicate/.test(
    String(fields.applicationType ?? fields.appType ?? ""),
  );
  const visibleDocKeys =
    docSet === panCorrSet && !needsExistingPan ? PAN_NEW_DOCUMENT_KEYS : docKeys;

  const requiredFieldNames = config.fields.filter((f) => f.required).map((f) => f.name);
  const appwriteOn = isAppwriteConfigured();
  const localhostCaptchaBypass = isLocalhostCaptchaBypassEnabled();
  const submitReady = evaluateSecureSubmitReadiness({
    secureOpen,
    validateRequired,
    requiredFieldNames,
    fields,
    docs,
    documentKeys: visibleDocKeys,
    privacyAccepted,
    captchaToken,
    captchaBypass: localhostCaptchaBypass,
    appwriteConfigured: appwriteOn,
  });
  const submitHint = submitReady.ready ? "" : secureSubmitHint(submitReady);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!submitReady.ready) {
      setError(submitHint || "Complete all required fields and documents.");
      if (submitReady.reason === "documents") {
        const { docErrors: next } = requiredDocumentFieldErrors(docs, visibleDocKeys);
        setDocErrors((prev) => ({ ...prev, ...next }));
      }
      return;
    }
    if (docSet === panNewSet) {
      const docMessage = validatePanApplicationDocuments(docs);
      if (docMessage) {
        setError(docMessage);
        return;
      }
    }
    if (docSet === panCorrSet) {
      const isCorrection = /Correction|Duplicate/.test(
        String(fields.applicationType ?? fields.appType ?? ""),
      );
      const docMessage = validatePanApplicationDocuments(docs, { correction: isCorrection });
      if (docMessage) {
        setError(docMessage);
        return;
      }
    }
    await submit({ privacyAccepted, captchaToken, secureDocKeys: visibleDocKeys });
  };

  if (status === "success") {
    return (
      <FormSuccessPanel serviceName={formType} secureReferenceId={secureReferenceId} feeSlug={slug} />
    );
  }

  return (
    <form className="card form-card" onSubmit={handleSubmit} noValidate>
      <ConfidentialSubmissionNotice slug={slug} docKeys={docKeys} fieldDefs={config.fields} context="public" />
      <p className="muted">{config.intro}</p>
      <div className="form-grid">
        {config.fields.map((field) => (
          <FormField key={field.name} field={field} value={fields[field.name]} onChange={update} />
        ))}

        <ServiceDocumentsPanel
          docKeys={visibleDocKeys}
          docs={docs}
          docErrors={docErrors}
          addFiles={addFiles}
          removeFile={removeFile}
          showAdditional={isAppwriteConfigured()}
          additional={additionalDocuments}
        />
      </div>
      {isAppwriteConfigured() ? (
        <SecureSubmissionControls
          privacyAccepted={privacyAccepted}
          onPrivacyChange={setPrivacyAccepted}
          captchaToken={captchaToken}
          onCaptchaToken={setCaptchaToken}
          progressPhase={progressPhase}
        />
      ) : null}
      {submitHint ? (
        <p className="form-error" role="alert">
          {submitHint}
        </p>
      ) : null}
      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}
      <button
        type="submit"
        className="btn btn-primary"
        disabled={status === "sending" || !submitReady.ready}
      >
        {status === "sending" ? "Submitting…" : "Submit application"}
      </button>
    </form>
  );
}