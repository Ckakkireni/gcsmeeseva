import DocumentUploadField from "./DocumentUploadField.jsx";
import AdditionalDocumentsSection from "./AdditionalDocumentsSection.jsx";
import { DOCUMENT_LABELS } from "../data/servicesCatalog.js";
import { DOCUMENT_ACCEPT } from "../utils/attachments.js";
import { uploadLimits } from "../config/uploadLimits.js";

function RequiredDocumentGrid({ docKeys, docs, docErrors, onAdd, onRemove, highlight }) {
  if (!docKeys.length) return null;
  return (
    <div className={`document-upload-grid field-full${highlight ? " document-upload-grid--highlight" : ""}`}>
      {docKeys.map((key) => (
        <DocumentUploadField
          key={key}
          id={`doc-${key}`}
          label={DOCUMENT_LABELS[key] ?? key}
          required
          hint={
            highlight && key === "photo"
              ? "Required — passport-size photo for this service."
              : undefined
          }
          files={docs[key]}
          accept={DOCUMENT_ACCEPT}
          maxFiles={key === "photo" || key === "signature" ? 1 : uploadLimits.maxFilesPerGroup}
          maxFileBytes={uploadLimits.maxFileBytes}
          onAdd={onAdd(key)}
          onRemove={(index) => onRemove(key, index)}
          error={docErrors[key]}
        />
      ))}
    </div>
  );
}

/** Required document slots plus optional additional document rows (secure submissions). */
export default function ServiceDocumentsPanel({
  docKeys = [],
  docs = {},
  docErrors = {},
  addFiles = () => () => {},
  removeFile = () => {},
  highlight,
  showAdditional = true,
  additional,
}) {
  const hasRequired = docKeys.length > 0;
  const showExtra = showAdditional && additional;

  if (!hasRequired && !showExtra) return null;

  return (
    <>
      {hasRequired ? (
        <RequiredDocumentGrid
          docKeys={docKeys}
          docs={docs}
          docErrors={docErrors}
          onAdd={addFiles}
          onRemove={removeFile}
          highlight={highlight}
        />
      ) : null}
      {showExtra ? (
        <AdditionalDocumentsSection
          rows={additional.rows}
          rowErrors={additional.rowErrors}
          onAddRow={additional.onAddRow}
          onRemoveRow={additional.onRemoveRow}
          onRowDocKeyChange={additional.onRowDocKeyChange}
          onRowAddFiles={additional.onRowAddFiles}
          onRowRemoveFile={additional.onRowRemoveFile}
          excludeKeys={docKeys}
        />
      ) : null}
    </>
  );
}