import { ADDITIONAL_DOCUMENT_MAX_FILES, ALL_DOCUMENT_TYPE_KEYS } from "../data/allDocumentTypes.js";
import { DOCUMENT_LABELS } from "../data/servicesCatalog.js";
import DocumentUploadField from "./DocumentUploadField.jsx";
import { DOCUMENT_ACCEPT } from "../utils/attachments.js";
import { uploadLimits } from "../config/uploadLimits.js";

export default function AdditionalDocumentsSection({
  rows,
  rowErrors,
  onAddRow,
  onRemoveRow,
  onRowDocKeyChange,
  onRowAddFiles,
  onRowRemoveFile,
  excludeKeys = [],
}) {
  const excluded = new Set(excludeKeys);
  const options = ALL_DOCUMENT_TYPE_KEYS.filter((k) => !excluded.has(k));

  return (
    <section className="additional-documents field-full" aria-labelledby="additional-documents-heading">
      <div className="additional-documents__head">
        <h3 id="additional-documents-heading" className="service-card-head">
          Additional documents
        </h3>
        <p className="muted small">Optional extra uploads beyond the required slots above.</p>
      </div>
      {rows.map((row) => (
        <div key={row.id} className="additional-documents__row card">
          <label className="field">
            <span>Document type</span>
            <select value={row.docKey} onChange={(e) => onRowDocKeyChange(row.id, e.target.value)}>
              <option value="">— Select type —</option>
              {options.map((key) => (
                <option key={key} value={key}>
                  {DOCUMENT_LABELS[key] ?? key}
                </option>
              ))}
            </select>
          </label>
          {row.docKey ? (
            <DocumentUploadField
              id={`extra-doc-${row.id}`}
              label={DOCUMENT_LABELS[row.docKey] ?? row.docKey}
              files={row.files}
              accept={DOCUMENT_ACCEPT}
              maxFiles={ADDITIONAL_DOCUMENT_MAX_FILES}
              maxFileBytes={uploadLimits.maxFileBytes}
              onAdd={onRowAddFiles(row.id)}
              onRemove={(index) => onRowRemoveFile(row.id, index)}
              error={rowErrors[row.id]}
            />
          ) : (
            <p className="muted small">Choose a document type, then attach files (up to {ADDITIONAL_DOCUMENT_MAX_FILES}).</p>
          )}
          <button type="button" className="text-btn additional-documents__remove" onClick={() => onRemoveRow(row.id)}>
            Remove this row
          </button>
        </div>
      ))}
      <button type="button" className="btn btn-sm" onClick={onAddRow}>
        + Add document
      </button>
    </section>
  );
}