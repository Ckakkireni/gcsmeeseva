import { useCallback, useEffect, useState } from "react";
import { deleteContactEnquiry, listContactEnquiries } from "../../services/appwrite/contactAdminService.js";

export default function AdminContactsPage() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const refresh = useCallback(async () => {
    setError("");
    try {
      const page = await listContactEnquiries();
      setRows(page.documents);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load contact messages");
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const remove = async (documentId, enquiryId) => {
    if (!window.confirm(`Delete contact message ${enquiryId}? This cannot be undone.`)) return;
    setBusyId(documentId);
    try {
      await deleteContactEnquiry(documentId);
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Delete failed");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="admin-contacts">
      <h1 className="admin-page-title">Contact messages</h1>
      <p className="muted admin-page-lead">Plaintext enquiries from the public contact form (not encrypted).</p>
      <button type="button" className="btn btn-sm btn-primary" onClick={refresh}>
        Refresh
      </button>
      {error ? <p className="form-error">{error}</p> : null}
      <div className="admin-table-wrap card admin-table-card" style={{ marginTop: 12 }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>When</th>
              <th>Name</th>
              <th>Email</th>
              <th>Subject</th>
              <th>Email status</th>
              <th>Message</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="muted">
                  No contact messages yet.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.$id}>
                  <td>
                    <code>{row.enquiryId}</code>
                  </td>
                  <td>{row.createdAt ? new Date(row.createdAt).toLocaleString() : "—"}</td>
                  <td>{row.name}</td>
                  <td>
                    <a href={`mailto:${row.email}`}>{row.email}</a>
                  </td>
                  <td>{row.subject || "—"}</td>
                  <td>
                    <span className="admin-pill admin-pill--notify">{row.notificationStatus || "—"}</span>
                  </td>
                  <td className="admin-contact-message">{row.message}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-xs admin-btn-danger"
                      disabled={busyId === row.$id}
                      onClick={() => remove(row.$id, row.enquiryId)}
                    >
                      Delete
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