import { useMemo, useState } from "react";
import FormField from "../FormField";
import ServiceDocumentsPanel from "../ServiceDocumentsPanel.jsx";
import FormSuccessPanel from "../FormSuccessPanel";
import {
  PAN_CORRECTION_DOCUMENT_KEYS,
  PAN_NEW_DOCUMENT_KEYS,
  validatePanApplicationDocuments,
} from "../../data/panApplicationDocuments";
import { useServiceFee } from "../../context/ServiceSettingsContext.jsx";
import { feeAsideText, formatInr } from "../../data/payment";
import { getServiceScreen } from "../../data/serviceScreens";
import { isLocalhostCaptchaBypassEnabled } from "../../config/captcha.js";
import { isAppwriteConfigured } from "../../services/appwrite/config.js";
import { requiredDocumentFieldErrors } from "../../utils/serviceDocumentValidation.js";
import { evaluateSecureSubmitReadiness, secureSubmitHint } from "../../utils/secureSubmitReadiness.js";
import { useFormEmailSubmit } from "../../hooks/useFormEmailSubmit";
import ConfidentialSubmissionNotice from "../ConfidentialSubmissionNotice";
import SecureSubmissionControls from "../SecureSubmissionControls";
import ServiceScreenLayout, { ServiceScreenHero } from "./ServiceScreenLayout";
import CreditReportMemberForm from "./CreditReportMemberForm";

const EKYC_CONSENT =
  "I hereby state that I have no objection in authenticating myself with Aadhaar-based authentication for PAN allotment. I understand that my details will be used only to process this application.";

function RationMemberForm({ slug, menu, config, formType, screen }) {
  const docKeys = config.documents ?? [];
  const fieldDefs = config.fields;
  const { fields, update, status, error, submit, secureOpen } = useFormEmailSubmit({
    formType,
    fieldDefs,
    docKeys,
    slug,
  });
  const [phase, setPhase] = useState(0);

  const hero = (
    <ServiceScreenHero title={menu.label} subtitle={screen.subtitle} badge={screen.badge} group={menu.group} />
  );

  if (status === "success") {
    return (
      <div className="form-page form-page--portal">
        {hero}
        <FormSuccessPanel serviceName={formType} feeSlug={slug} />
      </div>
    );
  }

  const isAp = fieldDefs.some((f) => f.name === "printFormat");
  const phase0Names = isAp
    ? ["agentMobile", "mode", "rationNumber", "aadhaar"]
    : ["agentMobile", "riceCardNumber", "aadhaar"];
  const phase1Names = isAp ? ["otp", "printFormat"] : ["otp"];
  const step = screen.steps[phase];

  const onPhase0 = async (e) => {
    e.preventDefault();
    const ok = await submit({ requiredNames: phase0Names, subjectSuffix: "OTP request", complete: false });
    if (ok) setPhase(1);
  };

  const onPhase1 = async (e) => {
    e.preventDefault();
    await submit({ requiredNames: [...phase0Names, ...phase1Names], subjectSuffix: "OTP verify" });
  };

  return (
    <div className="form-page form-page--portal">
      {hero}
      <ServiceScreenLayout banner={screen.banner} aside={{ title: "Steps", steps: screen.steps.map((s) => s.hint) }}>
        <ConfidentialSubmissionNotice slug={slug} docKeys={docKeys} fieldDefs={fieldDefs} />
        <form className="card service-form-card ration-flow" onSubmit={phase === 0 ? onPhase0 : onPhase1} noValidate>
          <div className="ration-step-pills">
            {screen.steps.map((s, i) => (
              <span key={s.title} className={i === phase ? "ration-step active" : "ration-step"}>
                {i + 1}. {s.title}
              </span>
            ))}
          </div>
          <p className="muted">{step.hint}</p>
          <div className="form-grid">
            {(phase === 0 ? phase0Names : phase1Names).map((name) => {
              const def = fieldDefs.find((f) => f.name === name);
              if (!def) return null;
              return <FormField key={def.name} field={def} value={fields[def.name]} onChange={update} />;
            })}
          </div>
          {error ? <p className="form-error">{error}</p> : null}
          <div className="service-form-actions">
            {phase === 1 ? (
              <button type="button" className="btn" onClick={() => setPhase(0)}>
                Back
              </button>
            ) : (
              <span />
            )}
            <button type="submit" className="btn btn-gold" disabled={status === "sending" || !secureOpen}>
              {status === "sending" ? "Sending…" : phase === 0 ? screen.submitOtpLabel : screen.verifyLabel}
            </button>
          </div>
        </form>
      </ServiceScreenLayout>
    </div>
  );
}

function EpanMemberForm({ slug, menu, config, formType, screen }) {
  const docKeys = config.documents ?? ["photo"];
  const fieldDefs = config.fields;
  const {
    fields,
    update,
    docs,
    docErrors,
    addFiles,
    removeFile,
    status,
    error,
    notice,
    submit,
    secureOpen,
    setError,
    setDocErrors,
    validateRequired,
    additionalDocuments,
  } = useFormEmailSubmit({
      formType,
      fieldDefs,
      docKeys,
      slug,
    });
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const localhostCaptchaBypass = isLocalhostCaptchaBypassEnabled();
  const appwriteOn = isAppwriteConfigured();
  const printRequiredNames = ["agentMobile", "pan", "name", "fatherName", "dob", "gender"];
  const hero = (
    <ServiceScreenHero title={menu.label} subtitle={screen.subtitle} badge={screen.badge} group={menu.group} />
  );
  const fieldByName = useMemo(() => Object.fromEntries(fieldDefs.map((f) => [f.name, f])), [fieldDefs]);
  const detailNames = ["name", "fatherName", "dob", "gender"];
  const printReady = evaluateSecureSubmitReadiness({
    secureOpen,
    validateRequired,
    requiredFieldNames: printRequiredNames,
    fields,
    docs,
    documentKeys: docKeys,
    privacyAccepted,
    captchaToken,
    captchaBypass: localhostCaptchaBypass,
    appwriteConfigured: appwriteOn,
  });
  const printHint = printReady.ready ? "" : secureSubmitHint(printReady);

  if (status === "success") {
    return (
      <div className="form-page form-page--portal">
        {hero}
        <FormSuccessPanel serviceName={formType} feeSlug={slug} />
      </div>
    );
  }

  return (
    <div className="form-page form-page--portal">
      {hero}
      <ServiceScreenLayout banner={screen.banner} aside={screen.aside}>
        <div className="card service-form-card epan-form">
          <ConfidentialSubmissionNotice slug={slug} docKeys={docKeys} fieldDefs={fieldDefs} />
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!printReady.ready) {
                setError(printHint || "Complete all required fields and documents.");
                const { docErrors: next } = requiredDocumentFieldErrors(docs, docKeys);
                setDocErrors((prev) => ({ ...prev, ...next }));
                return;
              }
              await submit({
                requiredNames: printRequiredNames,
                subjectSuffix: "Print card",
                captchaToken: appwriteOn ? captchaToken : "",
                privacyAccepted,
              });
            }}
            noValidate
          >
            <div className="form-grid epan-fetch-row">
              {fieldByName.agentMobile ? (
                <FormField field={fieldByName.agentMobile} value={fields.agentMobile} onChange={update} />
              ) : null}
              <FormField field={fieldByName.pan} value={fields.pan} onChange={update} />
              <div className="epan-charge">
                <span className="muted small">Fetch charge</span>
                <strong>{screen.fetchCharge}</strong>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                disabled={status === "sending"}
                onClick={() => submit({ requiredNames: ["agentMobile", "pan"], subjectSuffix: "Fetch details", complete: false })}
              >
                {status === "sending" ? "Sending…" : "Submit application"}
              </button>
            </div>
            <div className="form-grid">
              {detailNames.map((name) => (
                <FormField key={name} field={fieldByName[name]} value={fields[name]} onChange={update} />
              ))}
              <div className="epan-charge">
                <span className="muted small">Print charge</span>
                <strong>{screen.printCharge}</strong>
              </div>
            </div>
            <ServiceDocumentsPanel
              docKeys={docKeys}
              docs={docs}
              docErrors={docErrors}
              addFiles={addFiles}
              removeFile={removeFile}
              highlight
              showAdditional={isAppwriteConfigured()}
              additional={additionalDocuments}
            />
            {isAppwriteConfigured() ? (
              <SecureSubmissionControls
                privacyAccepted={privacyAccepted}
                onPrivacyChange={setPrivacyAccepted}
                captchaToken={captchaToken}
                onCaptchaToken={setCaptchaToken}
              />
            ) : null}
            {notice ? <p className="form-success">{notice}</p> : null}
            {printHint ? (
              <p className="form-error" role="alert">
                {printHint}
              </p>
            ) : null}
            {error ? (
              <p className="form-error" role="alert">
                {error}
              </p>
            ) : null}
            <button
              type="submit"
              className="btn btn-success btn-block"
              disabled={status === "sending" || !printReady.ready}
            >
              {status === "sending" ? "Sending…" : "Submit application"}
            </button>
          </form>
        </div>
      </ServiceScreenLayout>
    </div>
  );
}

function PortalMemberForm({ slug, menu, config, formType, screen }) {
  const fee = useServiceFee(slug);
  const feeChargeText = feeAsideText(fee) ?? screen.charge ?? screen.feeLabel;
  const asideFeeText = feeChargeText ?? screen.aside?.fee ?? screen.feeLabel ?? screen.charge;
  const priceInForm =
    screen.variant === "lookup" ||
    screen.variant === "generate" ||
    screen.variant === "tabs" ||
    screen.variant === "ekyc-pan";
  const priceInAside = !priceInForm && Boolean(asideFeeText);
  const feePill =
    fee?.amount > 0 && !priceInForm && !priceInAside ? formatInr(fee.amount) : null;
  const fieldDefs = config.fields;
  const docKeys = config.documents ?? [];
  const {
    fields,
    update,
    docs,
    docErrors,
    addFiles,
    removeFile,
    status,
    error,
    setError,
    setDocErrors,
    submit,
    validateRequired,
    secureOpen,
    secureReferenceId,
    progressPhase,
    additionalDocuments,
  } = useFormEmailSubmit({
    formType,
    fieldDefs,
    docKeys,
    slug,
  });
  const [consent, setConsent] = useState(false);
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [dlTab, setDlTab] = useState(screen.tabs?.[0]?.value ?? "");
  const localhostCaptchaBypass = isLocalhostCaptchaBypassEnabled();
  const appwriteOn = isAppwriteConfigured();

  const uploadDocKeys = useMemo(() => {
    if (slug === "nsdl-ekyc-pan" || screen.variant === "ekyc-pan") {
      return /Correction/.test(String(fields.appType ?? ""))
        ? PAN_CORRECTION_DOCUMENT_KEYS
        : PAN_NEW_DOCUMENT_KEYS;
    }
    return docKeys;
  }, [slug, screen.variant, fields.appType, docKeys]);

  const defaultRequiredNames = useMemo(
    () => fieldDefs.filter((f) => f.required).map((f) => f.name),
    [fieldDefs],
  );

  const fieldByName = useMemo(() => Object.fromEntries(fieldDefs.map((f) => [f.name, f])), [fieldDefs]);
  const hero = (
    <ServiceScreenHero
      title={menu.label}
      subtitle={screen.subtitle}
      badge={screen.badge}
      group={menu.group}
      feePill={feePill}
    />
  );

  const renderFields = (names) =>
    names.map((name) => {
      const def = fieldByName[name];
      if (!def) return null;
      return <FormField key={name} field={def} value={fields[name]} onChange={update} />;
    });

  if (status === "success") {
    return (
      <div className="form-page form-page--portal">
        {hero}
        <FormSuccessPanel serviceName={formType} secureReferenceId={secureReferenceId} feeSlug={slug} />
      </div>
    );
  }

  const secureControls = isAppwriteConfigured() ? (
    <SecureSubmissionControls
      privacyAccepted={privacyAccepted}
      onPrivacyChange={setPrivacyAccepted}
      captchaToken={captchaToken}
      onCaptchaToken={setCaptchaToken}
      progressPhase={progressPhase}
    />
  ) : null;

  const consentOk = !screen.consent || consent;

  const submitReadiness = (requiredNames = defaultRequiredNames) =>
    evaluateSecureSubmitReadiness({
      secureOpen,
      validateRequired,
      requiredFieldNames: requiredNames,
      fields,
      docs,
      documentKeys: uploadDocKeys,
      privacyAccepted: appwriteOn ? privacyAccepted && consentOk : privacyAccepted,
      captchaToken,
      captchaBypass: localhostCaptchaBypass,
      appwriteConfigured: appwriteOn,
      consentOk,
    });

  const applyDocumentValidation = (keys = uploadDocKeys) => {
    const { message, docErrors: next } = requiredDocumentFieldErrors(docs, keys);
    if (!message) return "";
    setError(message);
    setDocErrors((prev) => ({ ...prev, ...next }));
    return message;
  };

  const handleSubmit = async (e, opts = {}) => {
    e.preventDefault();
    const requiredNames = opts.requiredNames ?? defaultRequiredNames;
    const readiness = submitReadiness(requiredNames);
    if (!readiness.ready) {
      setError(readiness.message || secureSubmitHint(readiness));
      if (readiness.reason === "documents") applyDocumentValidation(uploadDocKeys);
      if (readiness.reason === "consent") {
        setError("Please accept the Aadhaar authentication consent.");
      }
      return;
    }
    if (slug === "uti-pan-apply") {
      const docMessage = validatePanApplicationDocuments(docs);
      if (docMessage) {
        setError(docMessage);
        applyDocumentValidation(uploadDocKeys);
        return;
      }
    }
    await submit({
      ...opts,
      requiredNames,
      secureDocKeys: uploadDocKeys,
      captchaToken: appwriteOn ? captchaToken : "",
      privacyAccepted: appwriteOn ? privacyAccepted && consentOk : privacyAccepted,
    });
  };

  const submitDisabled = (requiredNames = defaultRequiredNames) =>
    status === "sending" || !submitReadiness(requiredNames).ready;

  const submitHint = (requiredNames = defaultRequiredNames) => {
    const r = submitReadiness(requiredNames);
    return r.ready ? "" : secureSubmitHint(r);
  };

  const lookupFocus = screen.focusFields ?? [];
  const lookupRequiredNames = [...lookupFocus, "agentMobile"];
  const lookupSupportNames = fieldDefs.map((f) => f.name).filter((n) => !lookupFocus.includes(n));

  const renderSubmitMessage = (requiredNames = defaultRequiredNames) => {
    const hint = submitHint(requiredNames);
    if (hint) {
      return (
        <p className="form-error" role="alert">
          {hint}
        </p>
      );
    }
    if (error) {
      return (
        <p className="form-error" role="alert">
          {error}
        </p>
      );
    }
    return null;
  };

  const docPanelCommon = {
    docs,
    docErrors,
    addFiles,
    removeFile,
    showAdditional: isAppwriteConfigured(),
    additional: additionalDocuments,
  };

  let mainForm;

  if (screen.variant === "lookup") {
    mainForm = (
      <form
        className="card service-form-card lookup-card"
        onSubmit={(e) => handleSubmit(e, { requiredNames: [...lookupFocus, "agentMobile"] })}
        noValidate
      >
        <ConfidentialSubmissionNotice slug={slug} docKeys={docKeys} fieldDefs={fieldDefs} />
        <div className="lookup-focus">{renderFields(lookupFocus)}</div>
        {lookupSupportNames.length ? (
          <section className="lookup-support" aria-labelledby="lookup-support-heading">
            <h3 id="lookup-support-heading" className="service-card-head">
              Your details &amp; remarks
            </h3>
            <div className="form-grid">{renderFields(lookupSupportNames)}</div>
          </section>
        ) : null}
        <ServiceDocumentsPanel docKeys={docKeys} {...docPanelCommon} />
        <div className="lookup-meta">
          <div className="lookup-charge">
            <span className="muted">Service fee</span>
            <strong>{feeChargeText}</strong>
          </div>
          {secureControls}
          {renderSubmitMessage(lookupRequiredNames)}
          <button
            type="submit"
            className="btn btn-gold"
            disabled={submitDisabled(lookupRequiredNames)}
          >
            {status === "sending" ? "Sending…" : screen.submitLabel}
          </button>
        </div>
      </form>
    );
  } else if (screen.variant === "generate") {
    mainForm = (
      <form className="card service-form-card" onSubmit={handleSubmit} noValidate>
        <ConfidentialSubmissionNotice slug={slug} docKeys={docKeys} fieldDefs={fieldDefs} />
        <h3 className="service-card-head">Request details</h3>
        <div className="form-grid">{renderFields(fieldDefs.map((f) => f.name))}</div>
        <ServiceDocumentsPanel docKeys={docKeys} {...docPanelCommon} highlight={screen.uploadHighlight} />
        <div className="service-form-actions service-form-actions--split">
          <div className="lookup-charge">
            <span className="muted">Service fee</span>
            <strong>{feeChargeText}</strong>
          </div>
          {secureControls}
          {renderSubmitMessage()}
          <button type="submit" className="btn btn-gold" disabled={submitDisabled()}>
            {status === "sending" ? "Sending…" : screen.submitLabel}
          </button>
        </div>
      </form>
    );
  } else if (screen.variant === "tabs" && screen.tabs) {
    const modeValue = fields[screen.tabField] || dlTab;
    const active = screen.tabs.find((t) => t.value === modeValue) ?? screen.tabs[0];
    const tabFieldNames = fieldDefs.map((f) => f.name).filter((n) => n !== screen.tabField);
    mainForm = (
      <form
        className="card service-form-card"
        onSubmit={(e) => handleSubmit(e, { extraFields: { [screen.tabField]: active.value } })}
        noValidate
      >
        <ConfidentialSubmissionNotice slug={slug} docKeys={docKeys} fieldDefs={fieldDefs} />
        <div className="service-tabs" role="tablist">
          {screen.tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              className={active.value === tab.value ? "service-tab active" : "service-tab"}
              onClick={() => {
                setDlTab(tab.value);
                update(screen.tabField, tab.value);
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <h3 className="service-card-head">{active.label} request</h3>
        <div className="form-grid">{renderFields(tabFieldNames)}</div>
        <ServiceDocumentsPanel docKeys={docKeys} {...docPanelCommon} />
        <div className="service-form-actions service-form-actions--split">
          <div className="lookup-charge">
            <span className="muted">Service fee</span>
            <strong>{feeChargeText ?? active.charge}</strong>
          </div>
          {secureControls}
          {renderSubmitMessage()}
          <button type="submit" className="btn btn-gold" disabled={submitDisabled()}>
            {status === "sending" ? "Sending…" : screen.submitLabel}
          </button>
        </div>
      </form>
    );
  } else if (screen.variant === "sections" && screen.sections) {
    mainForm = (
      <form className="service-sections-form" onSubmit={handleSubmit} noValidate>
        <ConfidentialSubmissionNotice slug={slug} docKeys={docKeys} fieldDefs={fieldDefs} />
        {screen.sections.map((section) => (
          <section key={section.title} className="card service-form-card wizard-section">
            <h3>{section.title}</h3>
            <div className="form-grid">{renderFields(section.fields)}</div>
            {section.documents ? (
              <ServiceDocumentsPanel docKeys={docKeys} {...docPanelCommon} showAdditional={false} />
            ) : null}
          </section>
        ))}
        {screen.sections?.some((s) => s.documents) ? (
          <ServiceDocumentsPanel docKeys={[]} {...docPanelCommon} />
        ) : null}
        <div className="service-form-actions gst-actions">
          <button
            type="button"
            className="btn"
            disabled={status === "sending" || !secureOpen}
            onClick={(e) => handleSubmit(e, { subjectSuffix: "Draft", requiredNames: ["agentMobile"] })}
          >
            {status === "sending" ? "Sending…" : screen.draftLabel}
          </button>
          {secureControls}
          {renderSubmitMessage()}
          <button type="submit" className="btn btn-primary" disabled={submitDisabled()}>
            {status === "sending" ? "Sending…" : screen.submitLabel}
          </button>
        </div>
      </form>
    );
  } else if (screen.variant === "ekyc-pan") {
    const top = screen.topFields ?? [];
    const rest = fieldDefs.map((f) => f.name).filter((n) => !top.includes(n));
    mainForm = (
      <form className="card service-form-card" onSubmit={handleSubmit} noValidate>
        <ConfidentialSubmissionNotice slug={slug} docKeys={docKeys} fieldDefs={fieldDefs} />
        <div className="form-grid form-grid--triple">{renderFields(top)}</div>
        <div className="form-grid">{renderFields(rest)}</div>
        <ServiceDocumentsPanel docKeys={uploadDocKeys} {...docPanelCommon} />
        <label className="ekyc-consent">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>{EKYC_CONSENT}</span>
        </label>
        {secureControls}
        <div className="service-form-actions service-form-actions--split">
          <div className="lookup-charge">
            <span className="muted">Service fee</span>
            <strong>{feeChargeText ?? screen.feeLabel ?? "Rs. 299.00"}</strong>
          </div>
          <div>
            {renderSubmitMessage()}
            <button type="submit" className="btn btn-gold" disabled={submitDisabled()}>
              {status === "sending" ? "Sending…" : screen.submitLabel}
            </button>
          </div>
        </div>
      </form>
    );
  } else {
    mainForm = (
      <form className="card service-form-card" onSubmit={handleSubmit} noValidate>
        <ConfidentialSubmissionNotice slug={slug} docKeys={docKeys} fieldDefs={fieldDefs} />
        {config.intro ? <p className="muted">{config.intro}</p> : null}
        <div className="form-grid">{renderFields(fieldDefs.map((f) => f.name))}</div>
        <ServiceDocumentsPanel docKeys={docKeys} {...docPanelCommon} />
        <div className="service-form-actions">
          {secureControls}
          {renderSubmitMessage()}
          <button type="submit" className="btn btn-primary" disabled={submitDisabled()}>
            {status === "sending" ? "Sending…" : screen.submitLabel}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="form-page form-page--portal">
      {hero}
      <ServiceScreenLayout
        banner={screen.banner}
        aside={screen.aside}
        fee={priceInForm ? undefined : asideFeeText}
      >
        {mainForm}
      </ServiceScreenLayout>
    </div>
  );
}

export default function MemberServiceForm({ slug, menu, config }) {
  const screen = getServiceScreen(slug);
  const formType = config.emailSubject;

  if (screen.variant === "credit-report") {
    return <CreditReportMemberForm slug={slug} menu={menu} config={config} screen={screen} />;
  }
  if (screen.variant === "ration") {
    return <RationMemberForm slug={slug} menu={menu} config={config} formType={formType} screen={screen} />;
  }
  if (screen.variant === "epan") {
    return <EpanMemberForm slug={slug} menu={menu} config={config} formType={formType} screen={screen} />;
  }
  return <PortalMemberForm slug={slug} menu={menu} config={config} formType={formType} screen={screen} />;
}