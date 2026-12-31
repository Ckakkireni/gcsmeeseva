import MemberHelpStrip from "./MemberHelpStrip";
import ServiceScreenLayout, { ServiceScreenHero } from "./ServiceScreenLayout";

export default function MemberExternalServicePage({ menu }) {
  const href = menu.href;

  return (
    <div className="form-page form-page--portal">
      <ServiceScreenLayout
        hero={
          <ServiceScreenHero
            title={menu.label}
            subtitle="Opens the official Income Tax / Protean PAN status tracker in a new browser tab."
            badge="External"
            group={menu.group}
          />
        }
      >
        <div className="card member-info-card">
          <p className="muted">
            Use your acknowledgement number on the government site to check application status.
          </p>
          <a className="btn btn-primary" href={href} target="_blank" rel="noopener noreferrer">
            Open PAN / TAN status tracker
          </a>
          <MemberHelpStrip showDashboardLink />
        </div>
      </ServiceScreenLayout>
    </div>
  );
}