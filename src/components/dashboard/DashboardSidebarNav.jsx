import { NavLink, useLocation, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { isExternalMenuItem } from "../../data/memberMenu";
import { useMemberMenu } from "../../context/ServiceSettingsContext.jsx";
import DashboardServiceLink from "./DashboardServiceLink.jsx";
import { GroupIcon, IconChevron, IconOverview } from "./menuIcons";

const DEFAULT_OPEN_GROUP = "pan-services";

function isGroupActive(group, pathname) {
  return group.items.some((item) => pathname === `/dashboard/m/${item.slug}`);
}

export default function DashboardSidebarNav({ onNavigate }) {
  const memberMenu = useMemberMenu();
  const { pathname } = useLocation();
  const [openGroups, setOpenGroups] = useState(() =>
    Object.fromEntries(memberMenu.map((g) => [g.id, g.id === DEFAULT_OPEN_GROUP])),
  );

  useEffect(() => {
    const active = memberMenu.find((g) => isGroupActive(g, pathname));
    if (active) {
      setOpenGroups(Object.fromEntries(memberMenu.map((g) => [g.id, g.id === active.id])));
    }
  }, [pathname, memberMenu]);

  const toggleGroup = (id) => {
    setOpenGroups((prev) => {
      const willOpen = !prev[id];
      if (willOpen) {
        return Object.fromEntries(memberMenu.map((g) => [g.id, g.id === id]));
      }
      return { ...prev, [id]: false };
    });
  };

  return (
    <nav id="dashboard-service-menu" className="dash-nav dash-nav-rich" aria-label="Service menu">
      <p className="nav-section-label">Services</p>

      <NavLink
        to="/dashboard"
        end
        onClick={onNavigate}
        className={({ isActive }) => `dash-nav-item dash-nav-top${isActive ? " active" : ""}`}
      >
        <span className="nav-item-icon">
          <IconOverview />
        </span>
        <span className="nav-item-text">Overview</span>
      </NavLink>

      <ul className="nav-tree">
        {memberMenu.map((group) => {
          const open = openGroups[group.id];
          const groupActive = isGroupActive(group, pathname);
          return (
            <li key={group.id} className={`nav-tree-group${open ? " open" : ""}${groupActive ? " has-active" : ""}`}>
              <button
                type="button"
                className={`nav-tree-head${open ? " open" : ""}${groupActive ? " active" : ""}`}
                onClick={() => toggleGroup(group.id)}
                aria-expanded={open}
              >
                <span className="nav-item-icon">
                  <GroupIcon groupId={group.id} />
                </span>
                <span className="nav-item-text">{group.label}</span>
                <IconChevron open={open} />
              </button>
              {open ? (
                <ul className="nav-subtree">
                  {group.items.map((item) => (
                    <li key={item.slug}>
                      {isExternalMenuItem(item) ? (
                        <DashboardServiceLink item={item} className="nav-sub-link" onNavigate={onNavigate}>
                          <span className="nav-active-dot" aria-hidden="true" />
                          <span>{item.label}</span>
                        </DashboardServiceLink>
                      ) : (
                        <NavLink
                          to={`/dashboard/m/${item.slug}`}
                          onClick={onNavigate}
                          className={({ isActive }) => `nav-sub-link${isActive ? " active" : ""}`}
                        >
                          <span className="nav-active-dot" aria-hidden="true" />
                          <span>{item.label}</span>
                        </NavLink>
                      )}
                    </li>
                  ))}
                </ul>
              ) : null}
            </li>
          );
        })}
      </ul>

      <p className="nav-section-label nav-section-label--bottom">Support</p>
      <Link to="/contact" className="dash-nav-item dash-nav-external" onClick={onNavigate}>
        <span className="nav-item-text">Contact &amp; directions</span>
      </Link>
    </nav>
  );
}