import { Link } from "react-router-dom";
import { COMPANY } from "../../data/company";
import { useServiceFee } from "../../context/ServiceSettingsContext.jsx";
import { feeAsideText } from "../../data/payment";
import { getMemberInfoOverride } from "../../data/memberInfoOverrides";
import { whatsappChatUrl } from "../../utils/whatsapp";
import ServiceScreenLayout, { ServiceScreenHero } from "./ServiceScreenLayout";
import MemberHelpStrip from "./MemberHelpStrip";

const INFO_ASIDE = {
  title: "Get in touch",
  steps: [
    "This feature is limited on the website for now",
    "Use Contact or WhatsApp with your request details",
    `We reply ${COMPANY.hoursShort.toLowerCase()} (${COMPANY.hoursNote})`,
  ],
};

export default function MemberInfoPage({ menu }) {
  const fee = useServiceFee(menu.slug);
  const override = getMemberInfoOverride(menu.slug);
  const waUrl = whatsappChatUrl(`Hello ${COMPANY.shortName}, I need help with: ${menu.label}`);
  const limited = override?.limited !== false;
  const feeNote = feeAsideText(fee);

  return (
    <div className="form-page form-page--portal">
      <ServiceScreenLayout
        hero={
          <ServiceScreenHero
            title={menu.label}
            subtitle={override?.subtitle ?? "Online list not available — contact us instead."}
            badge={override?.badge ?? "Limited"}
            group={menu.group}
          />
        }
        aside={INFO_ASIDE}
        fee={fee?.amount > 0 ? feeNote : undefined}
      >
        <div className="card member-info-card">
          <div className={limited ? "member-info-empty" : "member-info-empty member-info-empty--open"}>
            {!limited && override ? (
              <>
                <h3 className="member-info-heading">{override.heading}</h3>
                <p className="muted member-info-lead">{override.lead}</p>
                {override.links?.length ? (
                  <div className="member-info-actions">
                    <p className="member-info-actions-title">Quick links</p>
                    <ul className="member-info-link-grid">
                      {override.links.map((link) => {
                        const key = link.to ?? link.href;
                        const external = Boolean(link.external && link.href);
                        const openHint = external ? "Opens in new tab →" : "Open form →";
                        return (
                          <li key={key}>
                            {external ? (
                              <a
                                className="card member-info-link"
                                href={link.href}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <span className="member-info-link-label">{link.label}</span>
                                <span className="small muted">{openHint}</span>
                              </a>
                            ) : (
                              <Link className="card member-info-link" to={link.to}>
                                <span className="member-info-link-label">{link.label}</span>
                                <span className="small muted">{openHint}</span>
                              </Link>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ) : null}
              </>
            ) : (
              <>
                <div className="member-info-icon" aria-hidden="true">
                  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
                    <rect x="9" y="3" width="6" height="4" rx="1" />
                    <path d="M9 12h6M9 16h6" />
                  </svg>
                </div>
                <h3 className="member-info-heading">Currently limited on this portal</h3>
                <p className="muted member-info-lead">
                  This section is not fully available on the website yet. Please use our{" "}
                  <Link to="/contact">Contact page</Link> or message us on WhatsApp and we will assist you.
                </p>
              </>
            )}
            <div className="member-info-cta">
              <Link className="btn btn-primary" to="/contact">
                Contact page
              </Link>
              <a className="btn btn-whatsapp" href={waUrl} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </div>
          </div>

          <MemberHelpStrip />
        </div>
      </ServiceScreenLayout>
    </div>
  );
}