import { ADMIN_REFRESH_INTERVALS } from "../../hooks/useAdminAutoRefresh.js";

export default function AdminAutoRefreshControl({ intervalMs, onIntervalChange, lastRefreshed }) {
  return (
    <label className="admin-auto-refresh">
      <span className="admin-auto-refresh__label">Auto-refresh</span>
      <select
        value={intervalMs}
        onChange={(e) => onIntervalChange(Number(e.target.value))}
        aria-label="Auto-refresh interval"
      >
        {ADMIN_REFRESH_INTERVALS.map((opt) => (
          <option key={opt.ms} value={opt.ms}>
            {opt.ms ? opt.label : "Off"}
          </option>
        ))}
      </select>
      {lastRefreshed ? (
        <span className="muted small admin-auto-refresh__meta">Updated {lastRefreshed.toLocaleTimeString()}</span>
      ) : null}
    </label>
  );
}