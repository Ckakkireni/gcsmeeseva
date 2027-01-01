import { useCallback, useMemo, useState } from "react";
import { ADDITIONAL_DOCUMENT_MAX_FILES } from "../data/allDocumentTypes.js";
import { uploadLimits } from "../config/uploadLimits.js";
import { isAllowedDocumentFile, formatBytes } from "../utils/attachments";
import { requiredDocumentFieldErrors } from "../utils/serviceDocumentValidation.js";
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
  const [extraDocRows, setExtraDocRows] = useState([]);
  const [extraRowErrors, setExtraRowErrors] = useState({});

  const update = (name, value) => setFields((p) => ({ ...p, [name]: value }));

  const newRowId = () =>
    typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `extra-${Date.now()}`;

  const onAddExtraRow = useCallback(() => {
    setExtraDocRows((prev) => [...prev, { id: newRowId(), docKey: "", files: [] }]);
  }, []);

  const onRemoveExtraRow = useCallback((id) => {
    setExtraDocRows((prev) => prev.filter((r) => r.id !== id));
    setExtraRowErrors((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  }, []);

  const onExtraRowDocKeyChange = useCallback((id, docKey) => {
    setExtraDocRows((prev) => prev.map((r) => (r.id === id ? { ...r, docKey, files: [] } : r)));
    setExtraRowErrors((p) => ({ ...p, [id]: "" }));
  }, []);

  const onExtraRowAddFiles = useCallback(
    (id) => (event) => {
      const picked = Array.from(event.target.files ?? []);
      event.target.value = "";
      setExtraRowErrors((p) => ({ ...p, [id]: "" }));
      for (const file of picked) {
        if (!isAllowedDocumentFile(file)) {
          setExtraRowErrors((p) => ({ ...p, [id]: `${file.name}: PDF, Word or image only.` }));
          return;
        }
        if (file.size > uploadLimits.maxFileBytes) {
          setExtraRowErrors((p) => ({
            ...p,
            [id]: `${file.name} exceeds ${formatBytes(uploadLimits.maxFileBytes)}.`,
          }));
          return;
        }
      }
      setExtraDocRows((prev) => {
        const row = prev.find((r) => r.id === id);
        if (!row?.docKey) {
          setExtraRowErrors((p) => ({ ...p, [id]: "Select a document type first." }));
          return prev;
        }
        return prev.map((r) => {
          if (r.id !== id) return r;
          const next = [...r.files, ...picked].slice(0, ADDITIONAL_DOCUMENT_MAX_FILES);
          return { ...r, files: next };
        });
      });
    },
    [],
  );

  const onExtraRowRemoveFile = useCallback((id, index) => {
    setExtraDocRows((prev) =>
      prev.map((r) => (r.id === id ? { ...r, files: r.files.filter((_, i) => i !== index) } : r)),
    );
  }, []);

  const additionalDocumentsApi = useMemo(
    () => ({
      rows: extraDocRows,
      rowErrors: extraRowErrors,
      onAddRow: onAddExtraRow,
      onRemoveRow: onRemoveExtraRow,
      onRowDocKeyChange: onExtraRowDocKeyChange,
      onRowAddFiles: onExtraRowAddFiles,
      onRowRemoveFile: onExtraRowRemoveFile,
    }),
    [
      extraDocRows,
      extraRowErrors,
      onAddExtraRow,
      onRemoveExtraRow,
      onExtraRowDocKeyChange,
      onExtraRowAddFiles,
      onExtraRowRemoveFile,
    ],
  );

  const buildExtraDocumentsPayload = () => {
    const out = [];
    const nextErrors = {};
    for (const row of extraDocRows) {
      if (!row.docKey && row.files.length) {
        nextErrors[row.id] = "Select a document type for these files.";
        continue;
      }
      if (!row.docKey) continue;
      for (const file of row.files) {
        out.push({ docKey: row.docKey, originalName: file.name, file });
      }
    }
    return { out, nextErrors };
  };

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

    const keysToValidate = secureDocKeys?.length ? secureDocKeys : docKeys;
    if (keysToValidate.length) {
      const { message: docMessage, docErrors: missingDocErrors } = requiredDocumentFieldErrors(docs, keysToValidate);
      if (docMessage) {
        setError(docMessage);
        setDocErrors((prev) => ({ ...prev, ...missingDocErrors }));
        setNotice("");
        setStatus("idle");
        return false;
      }
    }

    const { out: extraDocuments, nextErrors: extraErrors } = buildExtraDocumentsPayload();
    if (Object.keys(extraErrors).length) {
      setExtraRowErrors((p) => ({ ...p, ...extraErrors }));
      setError("Fix additional document rows before submitting.");
      setStatus("idle");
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
        extraDocuments,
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
        setExtraDocRows([]);
        setExtraRowErrors({});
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
    setExtraDocRows([]);
    setExtraRowErrors({});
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
    setDocErrors,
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
    additionalDocuments: additionalDocumentsApi,
  };
}