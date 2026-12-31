import { COMPANY } from "../../data/company";

export function ServiceScreenHero({ title, subtitle, badge, group, feePill }) {
  return (
    <header className="service-screen-hero">
      <div>
        {group ? <p className="small muted service-screen-crumb">{group}</p> : null}
        <div className="service-screen-title-row">
          <h2 className="service-screen-title">{title}</h2>
          {badge ? <span className="service-screen-badge">{badge}</span> : null}
          {feePill ? <span className="service-screen-fee-pill">{feePill}</span> : null}
        </div>
        {subtitle ? <p className="muted service-screen-sub">{subtitle}</p> : null}
      </div>
      <span className="service-screen-agent-pill">{COMPANY.shortName} services</span>
    </header>
  );
}

export function ServiceScreenAside({ aside, charge, fee }) {
  if (!aside) return null;
  const feeText =
    fee && charge && String(fee) === String(charge) ? fee : fee || charge;
  const showSecond =
    fee && charge && String(fee) !== String(charge) ? charge : null;
  return (
    <aside className="service-screen-aside" aria-label="Service help">
      <div className="card service-aside-card">
        {feeText ? (
          <p className="service-aside-fee">
            Service fee <strong>{feeText}</strong>
          </p>
        ) : null}
        {showSecond ? (
          <p className="service-aside-fee">
            Service charge <strong>{showSecond}</strong>
          </p>
        ) : null}
        <h3>{aside.title}</h3>
        <ol className="service-aside-steps">
          {aside.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>
    </aside>
  );
}

export default function ServiceScreenLayout({ hero, aside, charge, fee, banner, children }) {
  return (
    <div className="service-screen">
      {hero}
      {banner ? <div className="service-screen-banner">{banner}</div> : null}
      <div className="service-screen-grid">
        <div className="service-screen-main">{children}</div>
        <ServiceScreenAside aside={aside} charge={charge} fee={fee} />
      </div>
    </div>
  );
}