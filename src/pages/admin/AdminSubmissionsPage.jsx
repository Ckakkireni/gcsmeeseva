import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import AdminAutoRefreshControl from "../../components/admin/AdminAutoRefreshControl.jsx";
import SubmissionStatusBadge from "../../components/admin/SubmissionStatusBadge.jsx";
import { useAdminAutoRefresh } from "../../hooks/useAdminAutoRefresh.js";
import {
  canDownloadSubmission,
  deleteSubmission,
  deleteSubmissionsBulk,
  downloadSubmissionFile,
  listSubmissions,
  markSubmissionDownloaded,
  markSubmissionVerified,
  retrySubmissionNotification,
} from "../../services/appwrite/adminService.js";
import { formatBytes } from "../../utils/attachments";

export default function AdminSubmissionsPage() {
  const [rows, setRows] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [selected, setSelected] = useState(() => new Set());
  const [refreshIntervalMs, setRefreshIntervalMs] = useState(0);
  const [lastRefreshed, setLastRefreshed] = useState(null);

  const refresh = useCallback(async () => {
    setError("");
    try {
      const page = await listSubmissions({
        status: statusFilter || undefined,
        search: search.trim() || undefined,
        limit: 100,
      });
      setRows(page.documents);
      setSelected(new Set());
      setLastRefreshed(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load submissions");
    }
  }, [statusFilter, search]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useAdminAutoRefresh(refresh, refreshIntervalMs);

  const allSelected = rows.length > 0 && rows.every((r) => selected.has(r.submissionId));
  const someSelected = rows.some((r) => selected.has(r.submissionId));

  const toggleAll = () => {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(rows.map((r) => r.submissionId)));
  };

  const toggleOne = (submissionId) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(submissionId)) next.delete(submissionId);
      else next.add(submissionId);
      return next;
    });
  };

  const selectedIds = useMemo(() => [...selected], [selected]);

  const download = async (row) => {
    if (!canDownloadSubmission(row)) {
      setError(
        `Reference ${row.submissionId} has no downloadable file yet (status: ${row.status || "unknown"}). Only finalized submissions can be downloaded.`,
      );
      return;
    }
    setBusyId(row.submissionId);
    try {
      const blob = await downloadSubmissionFile(row.storageFileId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `submission-${row.submissionId}.pgp`;
      a.click();
      URL.revokeObjectURL(url);
      await markSubmissionDownloaded(row.submissionId);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Download failed");
    } finally {
      setBusyId("");
    }
  };

  const verify = async (submissionId) => {
    setBusyId(submissionId);
    try {
      await markSubmissionVerified(submissionId);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Update failed");
    } finally {
      setBusyId("");
    }
  };

  const remove = async (submissionId) => {
    if (!window.confirm("Permanently delete this encrypted submission from Appwrite?")) return;
    setBusyId(submissionId);
    try {
      await deleteSubmission(submissionId);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setBusyId("");
    }
  };

  const removeSelected = async () => {
    if (!selectedIds.length) return;
    if (!window.confirm(`Delete ${selectedIds.length} selected submission(s) permanently?`)) return;
    setBusyId("__bulk__");
    try {
      await deleteSubmissionsBulk({ submissionIds: selectedIds });
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Bulk delete failed");
    } finally {
      setBusyId("");
    }
  };

  const removeAllVisible = async () => {
    const label = statusFilter ? `all ${statusFilter} submissions` : "ALL submissions in the database";
    if (!window.confirm(`Delete ${label}? This cannot be undone.`)) return;
    if (window.prompt('Type DELETE to confirm') !== "DELETE") return;
    setBusyId("__bulk__");
    try {
      const result = await deleteSubmissionsBulk({
        deleteAll: true,
        status: statusFilter || undefined,
      });
      setError("");
      await refresh();
      if (result.errors?.length) {
        setError(`Deleted ${result.deleted}; ${result.errors.length} failed.`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete all failed");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="admin-submissions">
      <div className="admin-page-toolbar">
        <div className="admin-page-toolbar__title">
          <h1 className="admin-page-title">Submissions</h1>
          <p className="muted admin-page-lead">Encrypted requests ready for offline decryption and review.</p>
        </div>
        <div className="admin-page-toolbar__actions">
          <AdminAutoRefreshControl
            intervalMs={refreshIntervalMs}
            onIntervalChange={setRefreshIntervalMs}
            lastRefreshed={lastRefreshed}
          />
        </div>
      </div>
      <div className="admin-toolbar card admin-toolbar-card admin-toolbar-card--wrap">
        <input
          type="search"
          placeholder="Submission reference"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option value="AVAILABLE">Available</option>
          <option value="DOWNLOADED">Downloaded</option>
          <option value="VERIFIED">Verified</option>
          <option value="UPLOAD_PENDING">Upload pending</option>
          <option value="FAILED">Failed</option>
        </select>
        <button type="button" className="btn btn-sm btn-primary" onClick={refresh}>
          Refresh
        </button>
        <button
          type="button"
          className="btn btn-sm admin-btn-danger"
          disabled={!someSelected || busyId === "__bulk__"}
          onClick={removeSelected}
        >
          Delete selected ({selectedIds.length})
        </button>
        <button
          type="button"
          className="btn btn-sm admin-btn-danger"
          disabled={busyId === "__bulk__"}
          onClick={removeAllVisible}
        >
          Delete all{statusFilter ? ` (${statusFilter})` : ""}
        </button>
      </div>
      {error ? <p className="form-error">{error}</p> : null}
      <div className="admin-table-wrap card admin-table-card">
        <table className="admin-table admin-table--submissions">
          <thead>
            <tr>
              <th className="admin-th-check">
                <input
                  type="checkbox"
                  aria-label="Select all on page"
                  checked={allSelected}
                  onChange={toggleAll}
                />
              </th>
              <th>Reference</th>
              <th>Request type</th>
              <th>Created</th>
              <th>Expires</th>
              <th>Size</th>
              <th>Status</th>
              <th>Notification</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={9} className="muted">
                  No submissions match your filters.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.$id}>
                  <td className="admin-th-check">
                    <input
                      type="checkbox"
                      aria-label={`Select ${row.submissionId}`}
                      checked={selected.has(row.submissionId)}
                      onChange={() => toggleOne(row.submissionId)}
                    />
                  </td>
                  <td>
                    <Link className="admin-ref-link" to={`/admin/submissions/${row.submissionId}`}>
                      <code>{row.submissionId}</code>
                    </Link>
                  </td>
                  <td className="admin-request-type">{row.serviceName?.trim() || "—"}</td>
                  <td>{row.createdAt ? new Date(row.createdAt).toLocaleString() : "—"}</td>
                  <td>{row.expiresAt ? new Date(row.expiresAt).toLocaleString() : "—"}</td>
                  <td>{row.encryptedFileSize ? formatBytes(row.encryptedFileSize) : "—"}</td>
                  <td>
                    <SubmissionStatusBadge status={row.status} />
                  </td>
                  <td>
                    {row.notificationStatus ? (
                      <span className="admin-pill admin-pill--notify">{row.notificationStatus}</span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="admin-actions admin-actions--compact">
                    <Link className="btn btn-xs admin-btn-view" to={`/admin/submissions/${row.submissionId}`} title="View">
                      View
                    </Link>
                    <button
                      type="button"
                      className="btn btn-xs"
                      disabled={busyId === row.submissionId || !canDownloadSubmission(row)}
                      title={canDownloadSubmission(row) ? "Download .pgp" : "File not ready"}
                      onClick={() => download(row)}
                    >
                      DL
                    </button>
                    <button
                      type="button"
                      className="btn btn-xs"
                      disabled={busyId === row.submissionId}
                      onClick={() => verify(row.submissionId)}
                      title="Mark verified"
                    >
                      OK
                    </button>
                    <button
                      type="button"
                      className="btn btn-xs"
                      disabled={busyId === row.submissionId}
                      title="Retry notification email"
                      onClick={async () => {
                        setBusyId(row.submissionId);
                        try {
                          await retrySubmissionNotification(row.submissionId);
                          await refresh();
                        } catch (e) {
                          setError(e instanceof Error ? e.message : "Retry failed");
                        } finally {
                          setBusyId("");
                        }
                      }}
                    >
                      @
                    </button>
                    <button
                      type="button"
                      className="btn btn-xs admin-btn-danger"
                      disabled={busyId === row.submissionId}
                      title="Delete"
                      onClick={() => remove(row.submissionId)}
                    >
                      Del
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}