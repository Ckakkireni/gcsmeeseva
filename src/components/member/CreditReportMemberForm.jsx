import { useMemo, useState } from "react";
import FormField from "../FormField";
import FormSuccessPanel from "../FormSuccessPanel";
import { bureauById, CREDIT_BUREAUS, formatInr } from "../../data/creditReportBureaus";
import { isAppwriteConfigured } from "../../services/appwrite/config.js";
import { useFormEmailSubmit } from "../../hooks/useFormEmailSubmit";
import ConfidentialSubmissionNotice from "../ConfidentialSubmissionNotice";
import SecureSubmissionControls from "../SecureSubmissionControls";
import ServiceDocumentsPanel from "../ServiceDocumentsPanel.jsx";
import ServiceScreenLayout, { ServiceScreenHero } from "./ServiceScreenLayout";

const LOOKUP_MODES = [
  { value: "phone", label: "Via Phone Number" },
  { value: "detail", label: "Via Detail" },
];

export default function CreditReportMemberForm({ slug = "credit-report", menu, config, screen }) {
  const formType = config.emailSubject;
  const fieldDefs = config.fields;
  const {
    fields,
    update,
    status,
    error,
    submit,
    secureOpen,
    secureReferenceId,
    progressPhase,
    additionalDocuments,
  } = useFormEmailSubmit({
      formType,
      fieldDefs,
      slug,
    });

  const [bureauId, setBureauId] = useState("equifax");
  const [lookupMode, setLookupMode] = useState("phone");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");

  const bureau = useMemo(() => bureauById(bureauId), [bureauId]);
  const fieldByName = useMemo(() => Object.fromEntries(fieldDefs.map((f) => [f.name, f])), [fieldDefs]);

  const hero = (
    <ServiceScreenHero title={menu.label} subtitle={screen.subtitle} badge={screen.badge} group={menu.group} />
  );

  if (status === "success") {
    return (
      <div className="form-page form-page--portal">
        {hero}
        <FormSuccessPanel
          serviceName={formType}
          secureReferenceId={secureReferenceId}
          feeSlug={slug}
          paymentAmount={bureau.amount}
        />
      </div>
    );
  }

  const phoneFields = ["mobile", "fullName", "idType", "idNumber", "gender"];
  const detailFields = ["fullName", "mobile", "idType", "idNumber", "gender", "dob", "pincode", "address"];

  const visible =
    lookupMode === "phone"
      ? [...phoneFields, "agentMobile"]
      : [...detailFields, "agentMobile"];

  const onSubmit = async (e) => {
    e.preventDefault();
    await submit({
      requiredNames: visible,
      extraFields: {
        bureau: bureau.name,
        bureauId,
        lookupMode,
        serviceCharge: formatInr(bureau.amount),
        consent: "Y",
      },
      privacyAccepted,
      captchaToken,
    });
  };

  return (
    <div className="form-page form-page--portal">
      {hero}
      <ServiceScreenLayout aside={screen.aside}>
        <form className="card service-form-card credit-report-card" onSubmit={onSubmit} noValidate>
          <ConfidentialSubmissionNotice slug={slug} fieldDefs={fieldDefs} />
          <p className="credit-report-intro muted">
            Choose the bureau, confirm lookup mode, and generate the report PDF. Consent is submitted as{" "}
            <strong>Y</strong> automatically on send.
          </p>

          <div className="credit-bureau-grid" role="radiogroup" aria-label="Credit bureau">
            {CREDIT_BUREAUS.map((b) => (
              <button
                key={b.id}
                type="button"
                role="radio"
                aria-checked={bureauId === b.id}
                className={bureauId === b.id ? "credit-bureau-card active" : "credit-bureau-card"}
                onClick={() => setBureauId(b.id)}
              >
                <span className="credit-bureau-name">{b.name}</span>
                <span className="credit-bureau-desc">{b.description}</span>
                <span className="credit-bureau-price">{formatInr(b.amount)}</span>
              </button>
            ))}
          </div>

          <div className="service-tabs credit-lookup-tabs" role="tablist" aria-label="Lookup mode">
            {LOOKUP_MODES.map((mode) => (
              <button
                key={mode.value}
                type="button"
                role="tab"
                className={lookupMode === mode.value ? "service-tab active" : "service-tab"}
                aria-selected={lookupMode === mode.value}
                onClick={() => setLookupMode(mode.value)}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <div className="form-grid credit-report-fields">
            {visible.map((name) => {
              const def = fieldByName[name];
              if (!def) return null;
              return <FormField key={name} field={def} value={fields[name]} onChange={update} />;
            })}
          </div>

          <ServiceDocumentsPanel showAdditional={isAppwriteConfigured()} additional={additionalDocuments} />

          {isAppwriteConfigured() ? (
            <SecureSubmissionControls
              privacyAccepted={privacyAccepted}
              onPrivacyChange={setPrivacyAccepted}
              captchaToken={captchaToken}
              onCaptchaToken={setCaptchaToken}
              progressPhase={progressPhase}
            />
          ) : null}
          {error ? <p className="form-error">{error}</p> : null}

          <div className="credit-report-footer service-form-actions service-form-actions--split">
            <div className="lookup-charge">
              <span className="muted">Total charge</span>
              <strong>{formatInr(bureau.amount)}</strong>
            </div>
            <button
              type="submit"
              className="btn btn-gold credit-generate-btn"
              disabled={
                status === "sending" ||
                !secureOpen ||
                isAppwriteConfigured() && !privacyAccepted
              }
            >
              {status === "sending" ? "Sending…" : screen.submitLabel}
            </button>
          </div>
        </form>
      </ServiceScreenLayout>
    </div>
  );
}