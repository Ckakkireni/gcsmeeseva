import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import Logo from "./Logo";
import { COMPANY } from "../data/company";
import publicNav from "../data/publicNav.json";

export default function PublicHeader() {
  const [open, setOpen] = useState(false);
  const links = publicNav.headerLinks.filter((l) => l.enabled !== false);
  const cta = publicNav.headerCta?.enabled !== false ? publicNav.headerCta : null;

  return (
    <header className="site-header">
      <div className="container header-row">
        <Logo />
        <nav className={`nav-links${open ? " open" : ""}`} aria-label="Main">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} onClick={() => setOpen(false)}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="header-actions">
          {cta ? (
            <Link className="btn btn-primary btn-sm" to={cta.to} onClick={() => setOpen(false)}>
              {cta.label}
            </Link>
          ) : null}
          <button type="button" className="menu-btn" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
            Menu
          </button>
        </div>
      </div>
      <div className="top-bar">
        <div className="container">
          {COMPANY.shortName} · {COMPANY.hoursShort} · <a href={`tel:${COMPANY.phoneTel}`}>{COMPANY.phone}</a>
        </div>
      </div>
    </header>
  );
}