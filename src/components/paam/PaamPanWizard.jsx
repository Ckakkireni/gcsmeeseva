import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import DocumentUploadField from "../DocumentUploadField";
import FormSuccessPanel from "../FormSuccessPanel";
import { CORRECTION_FIELD_OPTIONS } from "../../data/paamCorrectionPanSteps";
import { DOCUMENT_LABELS } from "../../data/servicesCatalog";
import { uploadLimits } from "../../config/uploadLimits.js";
import { isAppwriteConfigured } from "../../services/appwrite/config.js";
import {
  CONFIDENTIAL_UNAVAILABLE_MESSAGE,
  confidentialSubmissionAllowed,
} from "../../data/confidentialSubmissions";
import ConfidentialSubmissionNotice from "../ConfidentialSubmissionNotice";
import SecureSubmissionControls from "../SecureSubmissionControls";
import { submitSecureEncryptedPackage } from "../../services/secureSubmissionService";
import { DOCUMENT_ACCEPT, isAllowedDocumentFile, formatBytes } from "../../utils/attachments";
import { formatApplicationDate } from "../../utils/panApplicationPdf";
import ApplicationSummaryAside from "./ApplicationSummaryAside";
import PanApplicationPreview from "./PanApplicationPreview";
import FormField from "../FormField";
import { PAAM_AADHAAR_PROOF_TEXT } from "../../data/paamProofOptions";
import { PAN_DOCUMENT_LABELS } from "../../data/panApplicationDocuments";

function CorrectionToggles({ selected, onChange }) {
  const toggle = (label) => {
    const next = selected.includes(label) ? selected.filter((l) => l !== label) : [...selected, label];
    onChange(next);
  };
  return (
    <div className="correction-toggles field-full">
      {CORRECTION_FIELD_OPTIONS.map((opt) => (
        <label key={opt.id} className="correction-toggle">
          <input type="checkbox" checked={selected.includes(opt.label)} onChange={() => toggle(opt.label)} />
          <span>{opt.label}</span>
        </label>
      ))}
    </div>
  );
}

export default function PaamPanWizard({
  slug,
  config,
  formType,
  steps,
  docKeys,
  docLabelsStep,
  feeSlug,
  applicationType,
  pdfFileName,
  generatePdfFn,
  applicantNameFromFields,
  previewMode = "new",
}) {
  const fieldByName = useMemo(() => Object.fromEntries(config.fields.map((f) => [f.name, f])), [config.fields]);
  const initial = useMemo(
    () =>
      Object.fromEntries(
        config.fields.map((f) => {
          if (f.defaultValue != null) return [f.name, f.defaultValue];
          if (f.readOnly && (f.name === "proofIdentity" || f.name === "proofAddress")) {
            return [f.name, PAAM_AADHAAR_PROOF_TEXT];
          }
          return [f.name, ""];
        }),
      ),
    [config.fields],
  );
  const initialDocs = useMemo(() => Object.fromEntries(docKeys.map((k) => [k, []])), [docKeys]);

  const [stepIndex, setStepIndex] = useState(0);
  const [fields, setFields] = useState(initial);
  const [docs, setDocs] = useState(initialDocs);
  const [correctionLabels, setCorrectionLabels] = useState([]);
  const [docErrors, setDocErrors] = useState({});
  const [stepError, setStepError] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [preparingPdf, setPreparingPdf] = useState(false);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [pdfBlob, setPdfBlob] = useState(null);
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [secureReferenceId, setSecureReferenceId] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [progressPhase, setProgressPhase] = useState("");
  const secureEnabled = isAppwriteConfigured();
  const formRef = useRef(null);
  const applicationDate = useMemo(() => formatApplicationDate(), []);

  const applicantName = applicantNameFromFields(fields);
  const currentStep = steps[stepIndex];
  const isCorrection = previewMode === "correction";

  const update = (name, value) => setFields((p) => ({ ...p, [name]: value }));

  const syncCorrections = (labels) => {
    setCorrectionLabels(labels);
    setFields((p) => ({ ...p, changeFields: labels.join(", ") }));
  };

  const addFiles = (key) => (event) => {
    const picked = Array.from(event.target.files ?? []);
    event.target.value = "";
    setDocErrors((p) => ({ ...p, [key]: "" }));
    for (const file of picked) {
      if (!isAllowedDocumentFile(file)) {
        setDocErrors((p) => ({ ...p, [key]: `${file.name}: PDF, Word or image only.` }));
        return;
      }
      if (file.size > uploadLimits.maxFileBytes) {
        setDocErrors((p) => ({ ...p, [key]: `${file.name} exceeds ${formatBytes(uploadLimits.maxFileBytes)}.` }));
        return;
      }
    }
    const next = [...docs[key], ...picked].slice(0, key === "photo" || key === "signature" ? 1 : uploadLimits.maxFilesPerGroup);
    setDocs((p) => ({ ...p, [key]: next }));
  };

  const validateStep = useCallback(() => {
    const step = steps[stepIndex];
    if (step.uploadLayout) {
      if (!docs.aadhar_card?.length) return `Upload ${PAN_DOCUMENT_LABELS.aadhar_card}.`;
      if (!docs.dob_proof?.length) return `Upload ${PAN_DOCUMENT_LABELS.dob_proof}.`;
      if (!docs.photo?.length) return `Upload ${PAN_DOCUMENT_LABELS.photo}.`;
      if (!docs.signature?.length) return `Upload ${PAN_DOCUMENT_LABELS.signature}.`;
      if (docKeys.includes("existing_pan_card") && !docs.existing_pan_card?.length) {
        return `Upload ${PAN_DOCUMENT_LABELS.existing_pan_card}.`;
      }
      return "";
    }
    if (step.review) {
      if (!confirmed) return "Confirm that the preview matches your documents.";
      return "";
    }
    if (isCorrection && step.sections?.some((s) => s.custom === "correction-toggles") && correctionLabels.length === 0) {
      return "Select at least one field to correct.";
    }
    const names = step.sections?.flatMap((s) => s.fields) ?? [];
    for (const name of names) {
      const def = fieldByName[name];
      if (def?.required && !String(fields[name] ?? "").trim()) {
        return `Fill in: ${def.label}`;
      }
    }
    return "";
  }, [stepIndex, fields, fieldByName, docs, confirmed, steps, isCorrection, correctionLabels, docKeys]);

  const buildPdf = useCallback(async () => {
    const mergedFields = isCorrection ? { ...fields, changeFields: correctionLabels.join(", ") || fields.changeFields } : fields;
    const blob = await generatePdfFn({
      fields: mergedFields,
      photoFile: docs.photo[0],
      signatureFile: docs.signature[0],
      applicationDate,
    });
    setPdfBlob(blob);
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    const url = URL.createObjectURL(blob);
    setPdfUrl(url);
    return blob;
  }, [fields, correctionLabels, docs, applicationDate, pdfUrl, generatePdfFn, isCorrection]);

  useEffect(() => () => {
    if (pdfUrl) URL.revokeObjectURL(pdfUrl);
  }, [pdfUrl]);

  const goNext = async () => {
    setStepError("");
    const message = validateStep();
    if (message) {
      setStepError(message);
      return;
    }

    if (stepIndex === steps.length - 2) {
      setPreparingPdf(true);
      try {
        await buildPdf();
        setStepIndex((i) => i + 1);
      } catch {
        setStepError("Could not build PDF preview. Try again.");
      } finally {
        setPreparingPdf(false);
      }
      return;
    }

    if (stepIndex < steps.length - 1) setStepIndex((i) => i + 1);
  };

  const goBack = () => {
    setStepError("");
    if (stepIndex > 0) setStepIndex((i) => i - 1);
  };

  const secureOpen = confidentialSubmissionAllowed(slug, docKeys, "paam");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStepError("");
    const message = validateStep();
    if (message) {
      setStepError(message);
      return;
    }
    if (!secureOpen) {
      setError(CONFIDENTIAL_UNAVAILABLE_MESSAGE);
      setStatus("error");
      return;
    }
    if (!privacyAccepted || !captchaToken) {
      setError("Accept the privacy notice and complete the security check.");
      setStatus("error");
      return;
    }
    setError("");
    setStatus("sending");
    try {
      let previewFile = pdfBlob;
      if (!previewFile) previewFile = await buildPdf();
      const previewPdf = new File([previewFile], pdfFileName, { type: "application/pdf" });
      const mergedFields = isCorrection
        ? { ...fields, changeFields: correctionLabels.join(", ") || fields.changeFields }
        : fields;
      const result = await submitSecureEncryptedPackage({
        serviceName: formType,
        fields: {
          ...Object.fromEntries(Object.entries(mergedFields).map(([k, v]) => [k, String(v ?? "")])),
          applicationDate,
        },
        docKeys,
        docs,
        extraDocuments: [
          { docKey: "application_preview", originalName: pdfFileName, file: previewPdf },
        ],
        privacyAccepted,
        captchaToken,
        onProgress: setProgressPhase,
      });
      setSecureReferenceId(result.referenceId);
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to send.");
    }
  };

  if (status === "success") {
    return (
      <FormSuccessPanel
        serviceName={formType}
        secureReferenceId={secureReferenceId}
        feeSlug={feeSlug}
      />
    );
  }

  const downloadPdf = () => {
    if (!pdfUrl) return;
    const a = document.createElement("a");
    a.href = pdfUrl;
    a.download = pdfFileName;
    a.click();
  };

  const supportingDocKeys = docKeys.filter((k) => k !== "photo" && k !== "signature");

  return (
    <div className="wizard-shell">
      <ConfidentialSubmissionNotice slug={slug} docKeys={docKeys} context="paam" />
      <nav aria-label="Application steps">
        <ol className="wizard-steps">
          {steps.map((step, i) => (
            <li key={step.id} className={i === stepIndex ? "active" : i < stepIndex ? "done" : ""}>
              <span className="wizard-step-num">{i + 1}</span>
              <span className="wizard-step-label">{step.title}</span>
            </li>
          ))}
        </ol>
      </nav>

      <div className="wizard-body">
        <div className="wizard-main">
          <form
            ref={formRef}
            className="wizard-form"
            noValidate
            onSubmit={stepIndex === steps.length - 1 ? handleSubmit : (ev) => ev.preventDefault()}
          >
            <p className="muted">{config.intro}</p>

            {currentStep.sections?.map((section) => (
              <section key={section.title} className="card wizard-section">
                <h3>{section.title}</h3>
                {section.hint ? <p className="muted small">{section.hint}</p> : null}
                {section.custom === "correction-toggles" ? (
                  <CorrectionToggles selected={correctionLabels} onChange={syncCorrections} />
                ) : null}
                <div className="form-grid">
                  {section.fields?.map((name) => {
                    const field = fieldByName[name];
                    if (!field) return null;
                    return <FormField key={name} field={field} value={fields[name]} onChange={update} />;
                  })}
                </div>
              </section>
            ))}

            {currentStep.uploadLayout ? (
              <>
                <div className="wizard-upload-row">
                  <section className="card wizard-section wizard-upload-card">
                    <h3>Photo</h3>
                    <p className="muted small">Passport-style image · max {formatBytes(uploadLimits.maxFileBytes)}</p>
                    {docs.photo[0]?.type?.startsWith("image/") ? (
                      <div className="upload-preview-box">
                        <img src={URL.createObjectURL(docs.photo[0])} alt="Applicant" />
                      </div>
                    ) : (
                      <div className="upload-preview-box empty">No photo selected</div>
                    )}
                    <DocumentUploadField
                      id="doc-photo"
                      label="Select photo *"
                      files={docs.photo}
                      accept="image/*"
                      maxFiles={1}
                      maxFileBytes={uploadLimits.maxFileBytes}
                      onAdd={addFiles("photo")}
                      onRemove={() => setDocs((p) => ({ ...p, photo: [] }))}
                      error={docErrors.photo}
                    />
                  </section>
                  <section className="card wizard-section wizard-upload-card">
                    <h3>Signature</h3>
                    <p className="muted small">Sign on white paper and upload · max {formatBytes(uploadLimits.maxFileBytes)}</p>
                    {docs.signature[0]?.type?.startsWith("image/") ? (
                      <div className="upload-preview-box signature">
                        <img src={URL.createObjectURL(docs.signature[0])} alt="Signature" />
                      </div>
                    ) : (
                      <div className="upload-preview-box empty">No signature selected</div>
                    )}
                    <DocumentUploadField
                      id="doc-signature"
                      label="Select signature *"
                      files={docs.signature}
                      accept="image/*"
                      maxFiles={1}
                      maxFileBytes={uploadLimits.maxFileBytes}
                      onAdd={addFiles("signature")}
                      onRemove={() => setDocs((p) => ({ ...p, signature: [] }))}
                      error={docErrors.signature}
                    />
                  </section>
                </div>
                <section className="card wizard-section">
                  <h3>Supporting documents</h3>
                  <div className="document-upload-grid">
                    {supportingDocKeys.map((key) => (
                      <DocumentUploadField
                        key={key}
                        id={`doc-${key}`}
                        label={`${docLabelsStep[key]} *`}
                        files={docs[key]}
                        accept={DOCUMENT_ACCEPT}
                        maxFiles={uploadLimits.maxFilesPerGroup}
                        maxFileBytes={uploadLimits.maxFileBytes}
                        onAdd={addFiles(key)}
                        onRemove={(index) => setDocs((p) => ({ ...p, [key]: p[key].filter((_, i) => i !== index) }))}
                        error={docErrors[key]}
                      />
                    ))}
                  </div>
                </section>
              </>
            ) : null}

            {currentStep.review ? (
              <section className="card wizard-section wizard-review">
                <div className="wizard-review-toolbar">
                  <h3>Application form preview</h3>
                  <div className="wizard-pdf-actions">
                    <button
                      type="button"
                      className="btn btn-sm"
                      disabled={!pdfUrl}
                      onClick={() => pdfUrl && window.open(pdfUrl, "_blank", "noopener")}
                    >
                      Open in new tab
                    </button>
                    <button type="button" className="btn btn-sm" disabled={!pdfUrl} onClick={downloadPdf}>
                      Download PDF
                    </button>
                  </div>
                </div>
                {pdfUrl ? (
                  <iframe title="PAN application PDF preview" className="wizard-pdf-frame" src={pdfUrl} />
                ) : (
                  <PanApplicationPreview
                    mode={previewMode}
                    fields={{ ...fields, changeFields: correctionLabels.join(", ") || fields.changeFields }}
                    photoFile={docs.photo[0]}
                    signatureFile={docs.signature[0]}
                    applicationDate={applicationDate}
                  />
                )}
                <label className="wizard-confirm">
                  <input type="checkbox" checked={confirmed} onChange={(ev) => setConfirmed(ev.target.checked)} />
                  <span>I have verified the preview matches my Aadhaar and supporting documents.</span>
                </label>
              </section>
            ) : null}

            {stepError ? <p className="form-error">{stepError}</p> : null}
            {error ? <p className="form-error">{error}</p> : null}

            {secureEnabled && secureOpen && currentStep.review ? (
              <SecureSubmissionControls
                privacyAccepted={privacyAccepted}
                onPrivacyChange={setPrivacyAccepted}
                captchaToken={captchaToken}
                onCaptchaToken={setCaptchaToken}
                progressPhase={progressPhase}
                disabled={status === "sending"}
              />
            ) : null}

            <div className="wizard-footer">
              {stepIndex > 0 ? (
                <button type="button" className="btn" onClick={goBack}>
                  Back
                </button>
              ) : (
                <span />
              )}
              {stepIndex < steps.length - 1 ? (
                <button type="button" className="btn btn-primary" onClick={goNext} disabled={preparingPdf}>
                  {preparingPdf ? "Preparing your application PDF…" : "Save & continue"}
                </button>
              ) : (
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={
                    status === "sending" ||
                    !secureOpen ||
                    (secureEnabled && (!privacyAccepted || !captchaToken))
                  }
                >
                  {status === "sending" ? "Submitting…" : "Submit application"}
                </button>
              )}
            </div>
          </form>
        </div>

        <ApplicationSummaryAside applicantName={applicantName} applicationType={applicationType} feeSlug={feeSlug} />
      </div>

      {preparingPdf ? (
        <div className="wizard-modal-overlay" role="status" aria-live="polite">
          <div className="wizard-modal card">
            <div className="wizard-spinner" aria-hidden="true" />
            <p>Preparing your application PDF…</p>
          </div>
        </div>
      ) : null}
    </div>
  );
}