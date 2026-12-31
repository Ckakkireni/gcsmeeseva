import { useState } from "react";
import { uploadLimits } from "../config/uploadLimits.js";
import { DOCUMENT_LABELS } from "../data/servicesCatalog";
import { isAllowedDocumentFile, formatBytes } from "../utils/attachments";
import {
  CONFIDENTIAL_UNAVAILABLE_MESSAGE,
  confidentialSubmissionAllowed,
  FORM_SUBMIT_UNAVAILABLE_MESSAGE,
  isConfidentialSubmission,
} from "../data/confidentialSubmissions";
import { submitSecureEncryptedPackage } from "../services/secureSubmissionService";
import { isAppwriteConfigured } from "../services/appwrite/config.js";

export function useFormEmailSubmit({
  formType,
  fieldDefs,
  docKeys = [],
  slug,
  context = "member",
}) {
  const initial = Object.fromEntries(fieldDefs.map((f) => [f.name, ""]));
  const initialDocs = Object.fromEntries(docKeys.map((k) => [k, []]));

  const confidential = isConfidentialSubmission({ slug, docKeys, fieldDefs, context });
  const secureOpen = confidentialSubmissionAllowed(slug, docKeys, context, fieldDefs);

  const [fields, setFields] = useState(initial);
  const [docs, setDocs] = useState(initialDocs);
  const [docErrors, setDocErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [secureReferenceId, setSecureReferenceId] = useState("");
  const [progressPhase, setProgressPhase] = useState("");

  const update = (name, value) => setFields((p) => ({ ...p, [name]: value }));

  const validateRequired = (names, allFields = fields) => {
    for (const name of names) {
      const def = fieldDefs.find((f) => f.name === name);
      if (def?.required && !String(allFields[name] ?? "").trim()) {
        return `Fill in: ${def.label}`;
      }
    }
    return "";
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
        setDocErrors((p) => ({
          ...p,
          [key]: `${file.name} exceeds ${formatBytes(uploadLimits.maxFileBytes)}.`,
        }));
        return;
      }
    }
    const max = key === "photo" || key === "signature" ? 1 : uploadLimits.maxFilesPerGroup;
    const next = [...docs[key], ...picked].slice(0, max);
    setDocs((p) => ({ ...p, [key]: next }));
  };

  const removeFile = (key, index) => setDocs((p) => ({ ...p, [key]: p[key].filter((_, i) => i !== index) }));

  const submit = async ({
    extraFields = {},
    requiredNames,
    subjectSuffix = "",
    complete = true,
    captchaToken = "",
    privacyAccepted = false,
    secureDocKeys = docKeys,
  } = {}) => {
    const names = requiredNames ?? fieldDefs.filter((f) => f.required).map((f) => f.name);
    const message = validateRequired(names);
    if (message) {
      setError(message);
      setNotice("");
      return false;
    }

    if (!isAppwriteConfigured()) {
      setError(confidential ? CONFIDENTIAL_UNAVAILABLE_MESSAGE : FORM_SUBMIT_UNAVAILABLE_MESSAGE);
      setStatus("error");
      return false;
    }

    if (confidential && !secureOpen) {
      setError(CONFIDENTIAL_UNAVAILABLE_MESSAGE);
      setNotice("");
      setStatus("error");
      return false;
    }

    setError("");
    setNotice("");
    setProgressPhase("");
    setStatus("sending");
    try {
      const mergedFields = Object.fromEntries(
        Object.entries({ ...fields, ...extraFields }).map(([k, v]) => [k, String(v ?? "")]),
      );

      const serviceName = subjectSuffix ? `${formType} — ${subjectSuffix}` : formType;
      const result = await submitSecureEncryptedPackage({
        serviceName,
        fields: mergedFields,
        docKeys: secureDocKeys,
        docs,
        privacyAccepted,
        captchaToken,
        onProgress: setProgressPhase,
      });
      setSecureReferenceId(result.referenceId);
      if (complete) {
        setStatus("success");
        setFields(initial);
        setDocs(initialDocs);
        setDocErrors({});
      } else {
        setStatus("idle");
        setNotice(`Secure submission received (ref ${result.referenceId}).`);
      }
      return true;
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to submit.");
      return false;
    } finally {
      setProgressPhase("");
    }
  };

  const reset = () => {
    setFields(initial);
    setDocs(initialDocs);
    setDocErrors({});
    setStatus("idle");
    setError("");
    setNotice("");
    setSecureReferenceId("");
    setProgressPhase("");
  };

  return {
    fields,
    setFields,
    update,
    docs,
    setDocs,
    docErrors,
    addFiles,
    removeFile,
    status,
    error,
    notice,
    setError,
    submit,
    reset,
    validateRequired,
    uploadLimits,
    confidential,
    secureOpen,
    secureReferenceId,
    progressPhase,
  };
}