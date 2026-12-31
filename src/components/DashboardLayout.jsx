import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Logo from "./Logo";
import DashboardSidebarNav from "./dashboard/DashboardSidebarNav";
import { IconMenu } from "./dashboard/menuIcons";
import { findMenuItem } from "../data/memberMenu";
import { COMPANY } from "../data/company";
import WhatsAppFab from "./WhatsAppFab";

function useMobileNavReset(pathname, setNavOpen) {
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px)");
    const close = () => {
      if (mq.matches) setNavOpen(false);
    };
    close();
    return undefined;
  }, [pathname, setNavOpen]);
}

export default function DashboardLayout() {
  const location = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const isMemberForm = location.pathname.startsWith("/dashboard/m/");
  const slugMatch = location.pathname.match(/^\/dashboard\/m\/([^/]+)/);
  const currentItem = slugMatch ? findMenuItem(slugMatch[1]) : null;
  const mobileTitle = currentItem?.label ?? (location.pathname === "/dashboard" ? "Overview" : "Our Services");

  useMobileNavReset(location.pathname, setMobileNavOpen);

  useEffect(() => {
    if (!mobileNavOpen) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") setMobileNavOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [mobileNavOpen]);

  return (
    <div className={`dashboard-shell${mobileNavOpen ? " dash-nav-open" : ""}`}>
      {mobileNavOpen ? (
        <button
          type="button"
          className="dash-backdrop"
          aria-label="Close service menu"
          onClick={() => setMobileNavOpen(false)}
        />
      ) : null}
      <aside
        className={`dash-sidebar dash-sidebar-light${mobileNavOpen ? " dash-sidebar--open" : ""}`}
      >
        <Logo theme="light" linked compact />
        <p className="dash-panel-tag">Service panel</p>
        <p className="muted small dash-note">
          {COMPANY.hoursShort}. {COMPANY.hoursNote}
        </p>
        <DashboardSidebarNav onNavigate={() => setMobileNavOpen(false)} />
      </aside>
      <div className={`dash-main${isMemberForm ? " dash-main--form" : ""}`}>
        <header className="dash-mobile-bar">
          <button
            type="button"
            className="dash-menu-toggle"
            aria-expanded={mobileNavOpen}
            aria-controls="dashboard-service-menu"
            onClick={() => setMobileNavOpen((v) => !v)}
          >
            <IconMenu />
            <span>Menu</span>
          </button>
          <p className="dash-mobile-title">{mobileTitle}</p>
        </header>
        <Outlet key={location.pathname} />
      </div>
      <WhatsAppFab />
    </div>
  );
}