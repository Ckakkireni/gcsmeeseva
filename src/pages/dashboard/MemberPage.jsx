import { Link, useParams } from "react-router-dom";
import MemberServiceForm from "../../components/member/MemberServiceForm";
import MemberInfoPage from "../../components/member/MemberInfoPage";
import MemberHelpStrip from "../../components/member/MemberHelpStrip";
import { ServiceScreenHero } from "../../components/member/ServiceScreenLayout";
import PaamCorrectionPanWizard from "../../components/paam/PaamCorrectionPanWizard";
import PaamNewPanWizard from "../../components/paam/PaamNewPanWizard";
import MemberExternalServicePage from "../../components/member/MemberExternalServicePage";
import { findMenuItem, isExternalMenuItem } from "../../data/memberMenu";
import { useIsServiceEnabled, useMemberMenu } from "../../context/ServiceSettingsContext.jsx";
import { MEMBER_FORMS } from "../../data/memberForms";
import NotFoundPage from "../NotFoundPage";

export default function MemberPage() {
  const { slug } = useParams();
  const memberMenu = useMemberMenu();
  const menu = findMenuItem(slug, memberMenu);
  const portalEnabled = useIsServiceEnabled(slug);

  if (!menu) return <NotFoundPage />;

  if (!portalEnabled) {
    return (
      <div className="form-page form-page--portal">
        <ServiceScreenHero title={menu.label} subtitle="This service is temporarily unavailable." badge="Off" group={menu.group} />
        <div className="card member-info-card">
          <p className="muted">An administrator has disabled this service. Please try again later or contact GCS.</p>
          <MemberHelpStrip showDashboardLink />
        </div>
      </div>
    );
  }

  if (isExternalMenuItem(menu)) {
    return <MemberExternalServicePage menu={menu} />;
  }

  if (menu.type === "info") {
    return <MemberInfoPage menu={menu} />;
  }

  const config = MEMBER_FORMS[slug];
  if (!config) {
    return (
      <div className="form-page form-page--portal">
        <ServiceScreenHero title={menu.label} subtitle="This service is being prepared." badge="Soon" group={menu.group} />
        <div className="card member-info-card">
          <p className="muted">
            This service is currently limited on the portal. Please use our{" "}
            <Link to="/contact">Contact page</Link> or WhatsApp and we will help you.
          </p>
          <MemberHelpStrip showDashboardLink />
        </div>
      </div>
    );
  }

  if (slug === "paam-new-pan" || slug === "paam-correction-pan") {
    const Wizard = slug === "paam-new-pan" ? PaamNewPanWizard : PaamCorrectionPanWizard;
    return (
      <div className="form-page form-page--wizard">
        <ServiceScreenHero title={menu.label} subtitle={config.intro} group={menu.group} />
        <Wizard formType={config.emailSubject} config={config} />
      </div>
    );
  }

  return <MemberServiceForm slug={slug} menu={menu} config={config} />;
}