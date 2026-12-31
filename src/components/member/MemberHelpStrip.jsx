import { Link } from "react-router-dom";
import { COMPANY } from "../../data/company";
import ContactChannels from "../ContactChannels";

/** Phone, hours, and quick contact — reuse on info & overview pages. */
export default function MemberHelpStrip({ showDashboardLink = false }) {
  return (
    <aside className="member-help-strip" aria-label="Support">
      <div className="member-help-strip-inner">
        <div>
          <p className="member-help-title">Need help?</p>
          <p className="small muted member-help-meta">
            <a href={`tel:${COMPANY.phoneTel}`}>{COMPANY.phone}</a>
          </p>
          <p className="small muted member-help-meta">
            {COMPANY.hoursShort}. {COMPANY.hoursNote}
          </p>
        </div>
        <ContactChannels className="contact-channels contact-channels--inline" compact />
      </div>
      {showDashboardLink ? (
        <p className="small muted member-help-foot">
          <Link to="/dashboard">Back to service overview</Link>
        </p>
      ) : null}
    </aside>
  );
}