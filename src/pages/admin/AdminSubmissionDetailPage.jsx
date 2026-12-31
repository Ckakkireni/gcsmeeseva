import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import SubmissionStatusBadge from "../../components/admin/SubmissionStatusBadge.jsx";
import {
  canDownloadSubmission,
  deleteSubmission,
  downloadSubmissionFile,
  getSubmission,
  markSubmissionDownloaded,
  markSubmissionVerified,
} from "../../services/appwrite/adminService.js";
import { formatBytes } from "../../utils/attachments";
import {
  humanizeFieldLabel,
  parseAttachmentSummary,
  parseFormFieldsMeta,
} from "../../utils/adminSubmissionMeta.js";

export default function AdminSubmissionDetailPage() {
  const { submissionId } = useParams();
  const [row, setRow] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError("");
    try {
      const doc = await getSubmission(submissionId);
      setRow(doc);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load submission");
    }
  }, [submissionId]);

  useEffect(() => {
    load();
  }, [load]);

  const download = async () => {
    if (!row) return;
    if (!canDownloadSubmission(row)) {
      setError(
        `No encrypted file in Storage for this row (status: ${row.status}). Submit must complete finalization before download.`,
      );
      return;
    }
    setBusy(true);
    try {
      const blob = await downloadSubmissionFile(row.storageFileId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `submission-${row.submissionId}.pgp`;
      a.click();
      URL.revokeObjectURL(url);
      await markSubmissionDownloaded(row.submissionId);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Download failed");
    } finally {
      setBusy(false);
    }
  };

  if (error && !row) return <p className="form-error">{error}</p>;
  if (!row) return <p className="muted">Loading submission…</p>;

  const attachments = parseAttachmentSummary(row.attachmentSummary);
  const fieldsMeta = parseFormFieldsMeta(row.formFieldsMeta);
  const requestLabel = row.serviceName?.trim() || "—";

  return (
    <div className="admin-detail">
      <div className="admin-detail-header">
        <div>
          <Link className="admin-back-link" to="/admin/submissions">
            ← All submissions
          </Link>
          <h1 className="admin-detail-title">{requestLabel}</h1>
          <p className="admin-detail-ref">
            Reference <code>{row.submissionId}</code>
          </p>
        </div>
        <div className="admin-detail-badges">
          <SubmissionStatusBadge status={row.status} />
          {row.notificationStatus ? (
            <span className="admin-pill admin-pill--notify">{row.notificationStatus}</span>
          ) : null}
        </div>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      <div className="admin-detail-grid">
        <section className="card admin-card admin-card--info">
          <h2>Request summary</h2>
          <dl className="admin-dl">
            <div>
              <dt>Request type</dt>
              <dd>{requestLabel}</dd>
            </div>
            <div>
              <dt>Created</dt>
              <dd>{row.createdAt ? new Date(row.createdAt).toLocaleString() : "—"}</dd>
            </div>
            <div>
              <dt>Expires</dt>
              <dd>{row.expiresAt ? new Date(row.expiresAt).toLocaleString() : "—"}</dd>
            </div>
            <div>
              <dt>Encrypted size</dt>
              <dd>{row.encryptedFileSize ? formatBytes(row.encryptedFileSize) : "—"}</dd>
            </div>
            <div>
              <dt>Key fingerprint</dt>
              <dd>
                <code className="admin-fingerprint">{row.keyFingerprint || "—"}</code>
              </dd>
            </div>
          </dl>
        </section>

        <section className="card admin-card admin-card--encrypt">
          <h2>Encrypted package</h2>
          <p className="muted small">
            Form answers and file contents are inside the <strong>.pgp</strong> blob. This dashboard never uses private
            keys — decrypt in the <strong>Offline Secure Document Manager</strong> after download.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            disabled={busy || !canDownloadSubmission(row)}
            onClick={download}
          >
            Download encrypted .pgp
          </button>
        </section>
      </div>

      <section className="card admin-card admin-card--form">
        <h2>Submitted fields (readonly)</h2>
        <p className="muted small admin-field-hint">
          Values are not stored in Appwrite in plain text. Filled fields are marked; open the decrypted package to read
          actual answers.
        </p>
        {fieldsMeta.length === 0 ? (
          <p className="muted">No field metadata for this submission (older record or contact-only).</p>
        ) : (
          <div className="admin-readonly-form form-grid">
            {fieldsMeta.map((f) => (
              <label className="field" key={f.name}>
                <span>{f.label || humanizeFieldLabel(f.name)}</span>
                <input
                  type="text"
                  readOnly
                  disabled
                  value={f.filled ? "Encrypted in package" : ""}
                  placeholder={f.filled ? "" : "Not provided"}
                  className={f.filled ? "admin-field-filled" : ""}
                />
              </label>
            ))}
          </div>
        )}
      </section>

      <section className="card admin-card admin-card--files">
        <h2>Documents submitted</h2>
        {attachments.length === 0 ? (
          <p className="muted">No file attachments for this request.</p>
        ) : (
          <ul className="admin-attachment-list">
            {attachments.map((a, i) => (
              <li key={`${a.docKey}-${i}`}>
                <span className="admin-attachment-key">{a.docKey}</span>
                <span className="admin-attachment-name">{a.originalName}</span>
                <span className="admin-pill admin-pill--file">Encrypted</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <div className="admin-detail-actions">
        <button
          type="button"
          className="btn btn-sm"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await markSubmissionVerified(row.submissionId);
              await load();
            } finally {
              setBusy(false);
            }
          }}
        >
          Mark verified
        </button>
        <button
          type="button"
          className="btn btn-sm admin-btn-danger"
          disabled={busy}
          onClick={async () => {
            if (!window.confirm("Delete this submission permanently?")) return;
            setBusy(true);
            try {
              await deleteSubmission(row.submissionId);
              window.location.href = "/admin/submissions";
            } finally {
              setBusy(false);
            }
          }}
        >
          Delete
        </button>
      </div>
    </div>
  );
}