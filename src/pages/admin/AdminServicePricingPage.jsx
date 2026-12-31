import { useEffect, useMemo, useState } from "react";
import menuData from "../../data/memberMenu.json";
import payment from "../../data/payment.json";
import { useServiceSettings } from "../../context/ServiceSettingsContext.jsx";
import {
  defaultSettingsMap,
  saveServiceSettings,
} from "../../services/serviceSettingsService.js";

function buildEditableRows(settingsBySlug) {
  const fees = payment.serviceFees ?? {};
  const rows = [];
  for (const group of menuData.groups) {
    for (const item of group.items) {
      const remote = settingsBySlug[item.slug];
      const fee = fees[item.slug];
      rows.push({
        serviceSlug: item.slug,
        menuLabel: item.label,
        groupId: group.id,
        groupLabel: group.label,
        menuEnabled: item.enabled !== false,
        label: remote?.label ?? fee?.label ?? item.label,
        amountInr: remote?.amount ?? fee?.amount ?? 0,
        enabled: remote?.enabled ?? item.enabled !== false,
      });
    }
  }
  return rows.sort((a, b) => a.groupLabel.localeCompare(b.groupLabel) || a.menuLabel.localeCompare(b.menuLabel));
}

function snapshotRow(row) {
  return {
    label: String(row.label).trim(),
    amountInr: Math.max(0, Math.floor(Number(row.amountInr) || 0)),
    enabled: row.enabled !== false,
  };
}

function rowToPayload(row) {
  const snap = snapshotRow(row);
  return {
    serviceSlug: row.serviceSlug,
    label: snap.label,
    amountInr: snap.amountInr,
    enabled: snap.enabled,
  };
}

function rowIsDirty(row, baselineBySlug) {
  const base = baselineBySlug[row.serviceSlug];
  if (!base) return true;
  const cur = snapshotRow(row);
  return cur.label !== base.label || cur.amountInr !== base.amountInr || cur.enabled !== base.enabled;
}

export default function AdminServicePricingPage() {
  const { settingsBySlug, refresh } = useServiceSettings();
  const [rows, setRows] = useState([]);
  const [baselineBySlug, setBaselineBySlug] = useState({});
  const [savingSlug, setSavingSlug] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");
  const [groupFilter, setGroupFilter] = useState("");
  const [enabledFilter, setEnabledFilter] = useState("all");

  const groupOptions = useMemo(
    () =>
      menuData.groups.map((g) => ({ id: g.id, label: g.label })).sort((a, b) => a.label.localeCompare(b.label)),
    [],
  );

  const syncFromServer = (settings) => {
    const built = buildEditableRows(settings);
    setRows(built);
    setBaselineBySlug(Object.fromEntries(built.map((r) => [r.serviceSlug, snapshotRow(r)])));
  };

  useEffect(() => {
    syncFromServer(settingsBySlug);
  }, [settingsBySlug]);

  const dirtySlugs = useMemo(
    () => rows.filter((r) => rowIsDirty(r, baselineBySlug)).map((r) => r.serviceSlug),
    [rows, baselineBySlug],
  );

  const filtered = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return rows.filter((r) => {
      if (groupFilter && r.groupId !== groupFilter) return false;
      if (enabledFilter === "enabled" && !r.enabled) return false;
      if (enabledFilter === "disabled" && r.enabled) return false;
      if (!q) return true;
      return (
        r.serviceSlug.includes(q) ||
        r.menuLabel.toLowerCase().includes(q) ||
        r.groupLabel.toLowerCase().includes(q)
      );
    });
  }, [rows, filter, groupFilter, enabledFilter]);

  const updateRow = (slug, patch) => {
    setRows((prev) => prev.map((r) => (r.serviceSlug === slug ? { ...r, ...patch } : r)));
    setMessage("");
    setError("");
  };

  const persistSlugs = async (slugs) => {
    const unique = [...new Set(slugs)];
    const items = rows.filter((r) => unique.includes(r.serviceSlug)).map(rowToPayload);
    if (!items.length) return 0;
    await saveServiceSettings(items);
    await refresh();
    return items.length;
  };

  const saveOne = async (serviceSlug) => {
    const row = rows.find((r) => r.serviceSlug === serviceSlug);
    if (!row || !rowIsDirty(row, baselineBySlug)) return;
    setSavingSlug(serviceSlug);
    setError("");
    setMessage("");
    try {
      const n = await persistSlugs([serviceSlug]);
      setMessage(n ? `Saved ${serviceSlug} to Appwrite.` : "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSavingSlug("");
    }
  };

  const resetLocal = () => {
    setRows(buildEditableRows(defaultSettingsMap()));
    setMessage("Rows reset from payment.json + menu (unsaved). Use Save on each changed row.");
    setError("");
  };

  return (
    <div className="admin-pricing">
      <h1 className="admin-page-title">Service pricing &amp; availability</h1>
      <p className="muted admin-page-lead">
        Edit a row and click <strong>Save</strong> on that row. Only that modified record is sent to Appwrite.{" "}
        <code>memberMenu.json</code> hard-disabled entries stay hidden regardless.
      </p>

      {message ? <p className="admin-banner admin-banner--ok">{message}</p> : null}
      {error ? <p className="form-error">{error}</p> : null}

      <div className="card admin-pricing-panel">
        <div className="admin-pricing-filters">
          <input
            type="search"
            className="admin-pricing-search"
            placeholder="Filter by name or slug…"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="Search services"
          />
          <select value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)} aria-label="Filter by group">
            <option value="">All groups</option>
            {groupOptions.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </select>
          <select
            value={enabledFilter}
            onChange={(e) => setEnabledFilter(e.target.value)}
            aria-label="Filter by enabled status"
          >
            <option value="all">All statuses</option>
            <option value="enabled">Enabled only</option>
            <option value="disabled">Disabled only</option>
          </select>
          <button type="button" className="btn btn-sm btn-outline admin-pricing-reset" onClick={resetLocal}>
            Reset from defaults
          </button>
        </div>
        <p className="muted small admin-pricing-meta">
          Showing {filtered.length} of {rows.length}
          {dirtySlugs.length ? ` · ${dirtySlugs.length} unsaved` : ""}
        </p>
        <div className="admin-table-wrap admin-pricing-table-wrap">
        <table className="admin-table admin-pricing-table">
          <thead>
            <tr>
              <th>Group</th>
              <th>Service</th>
              <th>Slug</th>
              <th>Fee label</th>
              <th>Amount (₹)</th>
              <th>Enabled</th>
              <th>Save</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="muted">
                  No services match the current filters.
                </td>
              </tr>
            ) : null}
            {filtered.map((row) => {
              const dirty = rowIsDirty(row, baselineBySlug);
              const saving = savingSlug === row.serviceSlug;
              return (
                <tr
                  key={row.serviceSlug}
                  className={`${!row.menuEnabled ? "admin-pricing-row--json-off" : ""}${dirty ? " admin-pricing-row--dirty" : ""}`}
                >
                  <td>{row.groupLabel}</td>
                  <td>{row.menuLabel}</td>
                  <td>
                    <code>{row.serviceSlug}</code>
                  </td>
                  <td>
                    <input
                      className="admin-pricing-input"
                      value={row.label}
                      onChange={(e) => updateRow(row.serviceSlug, { label: e.target.value })}
                    />
                  </td>
                  <td>
                    <input
                      className="admin-pricing-input admin-pricing-input--amount"
                      type="number"
                      min={0}
                      step={1}
                      value={row.amountInr}
                      onChange={(e) => updateRow(row.serviceSlug, { amountInr: e.target.value })}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`admin-pricing-toggle${row.enabled ? " admin-pricing-toggle--on" : ""}`}
                      disabled={!row.menuEnabled}
                      title={!row.menuEnabled ? "Disabled in memberMenu.json" : undefined}
                      onClick={() => updateRow(row.serviceSlug, { enabled: !row.enabled })}
                    >
                      {row.enabled ? "Enabled" : "Disabled"}
                    </button>
                  </td>
                  <td className="admin-pricing-save-cell">
                    <button
                      type="button"
                      className={`admin-pricing-save${dirty ? " admin-pricing-save--dirty" : ""}`}
                      disabled={!dirty || saving}
                      onClick={() => saveOne(row.serviceSlug)}
                    >
                      {saving ? "Saving…" : "Save"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  );
}