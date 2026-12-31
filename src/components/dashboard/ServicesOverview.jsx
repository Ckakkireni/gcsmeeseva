import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useMemberMenu, useServiceSettings } from "../../context/ServiceSettingsContext.jsx";
import { formatRsFeeAmount } from "../../data/payment";
import { buildDashboardTabs, dashboardItemHref, servicesForTab } from "../../data/dashboardServiceTabs.js";
import ServiceTileIcon from "./ServiceTileIcon.jsx";

function matchSearch(item, query) {
  if (!query) return true;
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return item.label.toLowerCase().includes(q) || item.slug.toLowerCase().includes(q);
}

export default function ServicesOverview() {
  const memberMenu = useMemberMenu();
  const { settingsBySlug } = useServiceSettings();
  const dashboardTabs = useMemo(() => buildDashboardTabs(memberMenu), [memberMenu]);
  const [activeTab, setActiveTab] = useState("all");
  const [search, setSearch] = useState("");
  const tabButtonRefs = useRef({});

  const activeTabLabel = dashboardTabs.find((t) => t.id === activeTab)?.label ?? "All Services";

  useEffect(() => {
    const el = tabButtonRefs.current[activeTab];
    el?.scrollIntoView?.({ behavior: "smooth", block: "nearest", inline: "center" });
  }, [activeTab]);

  const items = useMemo(() => {
    const tabItems = servicesForTab(activeTab, memberMenu);
    return tabItems.filter((item) => matchSearch(item, search));
  }, [activeTab, search, memberMenu]);

  return (
    <section className="services-overview" aria-labelledby="services-overview-title">
      <div className="services-overview-head">
        <h2 id="services-overview-title" className="services-overview-title">
          {activeTabLabel}
        </h2>
        <label className="services-search">
          <span className="visually-hidden">Search services</span>
          <input
            type="search"
            className="services-search-input"
            placeholder="Search services…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoComplete="off"
          />
        </label>
      </div>

      <label className="services-tab-picker">
        <span className="services-tab-picker-label">Category</span>
        <select
          className="services-tab-select"
          value={activeTab}
          aria-label="Service category"
          onChange={(e) => setActiveTab(e.target.value)}
        >
          {dashboardTabs.map((tab) => (
            <option key={tab.id} value={tab.id}>
              {tab.label}
            </option>
          ))}
        </select>
      </label>

      <div className="services-tabs-scroll">
        <div className="services-tabs" role="tablist" aria-label="Service categories">
          {dashboardTabs.map((tab) => (
            <button
              key={tab.id}
              ref={(node) => {
                if (node) tabButtonRefs.current[tab.id] = node;
              }}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`services-tab${activeTab === tab.id ? " services-tab--active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="services-tile-grid" role="tabpanel" aria-label={activeTabLabel}>
        {items.map((item) => (
          <Link
            key={`${item.groupId}-${item.slug}`}
            className="service-tile-card"
            to={dashboardItemHref(item)}
          >
            <ServiceTileIcon slug={item.slug} groupId={item.groupId} />
            <span className="service-tile-label">{item.label}</span>
            {(() => {
              const fee = settingsBySlug[item.slug];
              const rs = fee?.amount > 0 ? formatRsFeeAmount(fee.amount) : null;
              return rs ? <span className="service-tile-fee">{rs}</span> : null;
            })()}
          </Link>
        ))}
      </div>

      {items.length === 0 ? (
        <p className="muted services-overview-empty">
          No services match your search. Try another tab or clear the search box.
        </p>
      ) : null}
    </section>
  );
}