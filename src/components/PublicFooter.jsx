import { Link } from "react-router-dom";
import Logo from "./Logo";
import ContactChannels from "./ContactChannels";
import { COMPANY } from "../data/company";
import { HOME_SERVICES } from "../data/servicesCatalog";

export default function PublicFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Logo linked={false} theme="dark" />
          <p className="footer-about">
            {COMPANY.name} provides PAN, tax consultant, document and verification services across India. Support{" "}
            {COMPANY.hoursShort}. {COMPANY.hoursNote}
          </p>
        </div>
        <div>
          <h4>Company</h4>
          <ul>
            <li>
              <Link to="/about">About Us</Link>
            </li>
            <li>
              <Link to="/privacy">Privacy Policy</Link>
            </li>
            <li>
              <Link to="/terms">Terms &amp; Conditions</Link>
            </li>
          </ul>
        </div>
        <div>
          <h4>Services</h4>
          <ul>
            {HOME_SERVICES.slice(0, 4).map((s) => (
              <li key={s.slug}>
                <Link to={`/dashboard/services/${s.slug}`}>{s.title}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4>Contact Us</h4>
          <ul className="contact-list">
            <li>
              <a href={`tel:${COMPANY.phoneTel}`}>{COMPANY.phone}</a>
            </li>
            <li>
              {COMPANY.hours} {COMPANY.hoursNote}
            </li>
            <li>
              <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>
            </li>
            <li>{COMPANY.address}</li>
          </ul>
          <ContactChannels className="contact-channels stack footer-channels" compact onDark />
        </div>
      </div>
      <div className="container footer-bottom">© {COMPANY.year} {COMPANY.name}. All Rights Reserved.</div>
    </footer>
  );
}