import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Query } from "appwrite";
import AdminAutoRefreshControl from "../../components/admin/AdminAutoRefreshControl.jsx";
import { useAdminAutoRefresh } from "../../hooks/useAdminAutoRefresh.js";
import { getDatabases } from "../../services/appwrite/client.js";
import { getAppwriteConfig } from "../../services/appwrite/config.js";
import { uploadLimits } from "../../config/uploadLimits.js";

const STAT_CARDS = [
  { key: "available", label: "Available", accent: "admin-stat--green" },
  { key: "downloaded", label: "Downloaded", accent: "admin-stat--blue" },
  { key: "verified", label: "Verified", accent: "admin-stat--purple" },
  { key: "expiringSoon", label: "Expiring ≤ 48h", accent: "admin-stat--amber" },
  { key: "storageUsedMb", label: "Storage (encrypted)", accent: "admin-stat--teal", suffix: " MB" },
  { key: "retentionDays", label: "Retention policy", accent: "admin-stat--slate", suffix: " days" },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [refreshIntervalMs, setRefreshIntervalMs] = useState(0);
  const [lastRefreshed, setLastRefreshed] = useState(null);

  const load = useCallback(async () => {
    setError("");
    try {
      const { databaseId, submissionsCollectionId } = getAppwriteConfig();
      const databases = getDatabases();
      const all = await databases.listDocuments(databaseId, submissionsCollectionId, [Query.limit(500)]);
      const docs = all.documents;
      const now = Date.now();
      const day = 86400000;
      let storageUsed = 0;
      const summary = {
        total: docs.length,
        available: 0,
        downloaded: 0,
        verified: 0,
        expiringSoon: 0,
      };
      for (const d of docs) {
        storageUsed += Number(d.encryptedFileSize) || 0;
        if (d.status === "AVAILABLE") summary.available += 1;
        if (d.status === "DOWNLOADED") summary.downloaded += 1;
        if (d.status === "VERIFIED") summary.verified += 1;
        const expires = Date.parse(d.expiresAt);
        if (expires - now < 2 * day && expires > now) summary.expiringSoon += 1;
      }
      setStats({
        ...summary,
        storageUsedMb: (storageUsed / (1024 * 1024)).toFixed(1),
        retentionDays: uploadLimits.retentionDays,
      });
      setLastRefreshed(new Date());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load dashboard");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useAdminAutoRefresh(load, refreshIntervalMs);

  if (error && !stats) return <p className="form-error">{error}</p>;
  if (!stats) return <p className="muted">Loading dashboard…</p>;

  return (
    <div className="admin-dashboard">
      <div className="admin-page-toolbar">
        <div className="admin-page-toolbar__title">
          <h1 className="admin-page-title">Dashboard</h1>
          <p className="muted admin-page-lead">
            {stats.total} total submission{stats.total === 1 ? "" : "s"} · decrypt only in the offline manager
          </p>
        </div>
        <div className="admin-page-toolbar__actions">
          <AdminAutoRefreshControl
            intervalMs={refreshIntervalMs}
            onIntervalChange={setRefreshIntervalMs}
            lastRefreshed={lastRefreshed}
          />
          <button type="button" className="btn btn-sm btn-primary" onClick={load}>
            Refresh
          </button>
        </div>
      </div>
      {error ? <p className="form-error">{error}</p> : null}
      <div className="admin-stat-grid">
        {STAT_CARDS.map((card) => (
          <section key={card.key} className={`card admin-stat-card ${card.accent}`}>
            <span className="admin-stat-label">{card.label}</span>
            <strong className="admin-stat-value">
              {stats[card.key]}
              {card.suffix || ""}
            </strong>
          </section>
        ))}
      </div>
      <div className="card admin-callout">
        <p className="muted">
          This dashboard lists request types and attachment names only. Field values stay inside the encrypted{" "}
          <strong>.pgp</strong> package.
        </p>
        <Link className="btn btn-primary" to="/admin/submissions">
          View submissions
        </Link>
      </div>
    </div>
  );
}