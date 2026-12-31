import { formatBytes } from "../utils/attachments";

export default function DocumentUploadField({
  id,
  label,
  hint,
  files,
  accept,
  maxFiles,
  maxFileBytes,
  onAdd,
  onRemove,
  error,
}) {
  return (
    <div className="document-upload-field">
      <span className="doc-label">{label}</span>
      {hint ? <p className="muted small">{hint}</p> : null}
      <input id={id} type="file" multiple accept={accept} onChange={onAdd} />
      <p className="muted small">
        PDF, Word, images · max {maxFiles} files · {formatBytes(maxFileBytes)} each
      </p>
      {files.length > 0 ? (
        <ul className="file-list">
          {files.map((file, index) => (
            <li key={`${file.name}-${index}`}>
              <span>
                {file.name} <small>({formatBytes(file.size)})</small>
              </span>
              <button type="button" className="text-btn" onClick={() => onRemove(index)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {error ? <p className="form-error">{error}</p> : null}
    </div>
  );
}