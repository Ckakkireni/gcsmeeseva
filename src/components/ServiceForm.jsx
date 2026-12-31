import { useState } from "react";
import DocumentUploadField from "./DocumentUploadField";
import FormField from "./FormField";
import FormSuccessPanel from "./FormSuccessPanel";
import {
  PAN_CORRECTION_DOCUMENT_KEYS,
  PAN_NEW_DOCUMENT_KEYS,
  validatePanApplicationDocuments,
} from "../data/panApplicationDocuments";
import { DOCUMENT_LABELS } from "../data/servicesCatalog";
import { useFormEmailSubmit } from "../hooks/useFormEmailSubmit";
import ConfidentialSubmissionNotice from "./ConfidentialSubmissionNotice";
import SecureSubmissionControls from "./SecureSubmissionControls";
import { DOCUMENT_ACCEPT } from "../utils/attachments";
import { uploadLimits } from "../config/uploadLimits.js";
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
    submit,
    secureOpen,
    secureReferenceId,
    progressPhase,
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

  const handleSubmit = async (e) => {
    e.preventDefault();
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
    await submit({ privacyAccepted, captchaToken });
  };

  if (status === "success") {
    return (
      <FormSuccessPanel serviceName={formType} secureReferenceId={secureReferenceId} feeSlug={slug} />
    );
  }

  const needsExistingPan = /Correction|Duplicate/.test(
    String(fields.applicationType ?? fields.appType ?? ""),
  );
  const visibleDocKeys =
    docSet === panCorrSet && !needsExistingPan ? PAN_NEW_DOCUMENT_KEYS : docKeys;

  return (
    <form className="card form-card" onSubmit={handleSubmit} noValidate>
      <ConfidentialSubmissionNotice slug={slug} docKeys={docKeys} fieldDefs={config.fields} context="public" />
      <p className="muted">{config.intro}</p>
      <div className="form-grid">
        {config.fields.map((field) => (
          <FormField key={field.name} field={field} value={fields[field.name]} onChange={update} />
        ))}

        {visibleDocKeys.length > 0 ? (
          <div className="field-full document-upload-grid">
            {visibleDocKeys.map((key) => (
              <DocumentUploadField
                key={key}
                id={`doc-${key}`}
                label={DOCUMENT_LABELS[key] ?? key}
                files={docs[key]}
                accept={DOCUMENT_ACCEPT}
                maxFiles={uploadLimits.maxFilesPerGroup}
                maxFileBytes={uploadLimits.maxFileBytes}
                onAdd={addFiles(key)}
                onRemove={(index) => removeFile(key, index)}
                error={docErrors[key]}
              />
            ))}
          </div>
        ) : null}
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
      {error ? <p className="form-error">{error}</p> : null}
      <button
        type="submit"
        className="btn btn-primary"
        disabled={
          status === "sending" ||
          !secureOpen ||
          (isAppwriteConfigured() && (!privacyAccepted || !captchaToken))
        }
      >
        {status === "sending" ? "Submitting…" : "Submit application"}
      </button>
    </form>
  );
}