import { useState } from "react";
import ContactChannels from "../components/ContactChannels";
import { COMPANY } from "../data/company";
import FormSuccessPanel from "../components/FormSuccessPanel";
import SecureSubmissionControls from "../components/SecureSubmissionControls";
import { FORM_SUBMIT_UNAVAILABLE_MESSAGE } from "../data/confidentialSubmissions";
import { isAppwriteConfigured } from "../services/appwrite/config.js";
import { isContactFormConfigured, submitContactEnquiry } from "../services/contactSubmissionService";

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [referenceId, setReferenceId] = useState("");

  const contactReady = isContactFormConfigured();

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill in all required fields.");
      return;
    }
    if (!contactReady) {
      setError(FORM_SUBMIT_UNAVAILABLE_MESSAGE);
      return;
    }
    if (!privacyAccepted || !captchaToken) {
      setError("Accept the privacy notice and complete the security check.");
      return;
    }
    setStatus("sending");
    setError("");
    try {
      const result = await submitContactEnquiry({
        ...form,
        privacyAccepted,
        captchaToken,
      });
      setReferenceId(result.referenceId);
      setStatus("success");
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Failed to submit.");
    }
  };

  return (
    <section className="section">
      <div className="container contact-grid">
        <div className="card">
          <h1>Contact</h1>
          <p className="muted">
            We are available {COMPANY.hours}. {COMPANY.hoursNote}
          </p>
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
            <li>
              <a href={COMPANY.mapsUrl} target="_blank" rel="noopener noreferrer">
                Get directions (Google Maps)
              </a>
            </li>
          </ul>
          <ContactChannels className="contact-channels stack" />
        </div>
        {status === "success" ? (
          <FormSuccessPanel
            serviceName="Contact enquiry"
            secureReferenceId={referenceId}
            variant="contact"
          />
        ) : (
          <form className="card form-card" onSubmit={onSubmit} noValidate>
            <h2>Send a message</h2>
            <p className="muted small">
              Your message is stored in our admin system and emailed to our team (not encrypted like
              document application forms).
            </p>
            <div className="form-grid">
              {[
                ["name", "Name", "text"],
                ["email", "Email", "email"],
                ["phone", "Mobile", "tel"],
                ["subject", "Subject", "text"],
              ].map(([key, label, type]) => (
                <label className="field" key={key}>
                  <span>{label} *</span>
                  <input
                    type={type}
                    value={form[key]}
                    aria-required={key === "name" || key === "email" ? "true" : undefined}
                    onChange={(e) => setForm((p) => ({ ...p, [key]: e.target.value }))}
                  />
                </label>
              ))}
              <label className="field field-full">
                <span>Message *</span>
                <textarea
                  rows={5}
                  aria-required="true"
                  value={form.message}
                  onChange={(e) => setForm((p) => ({ ...p, message: e.target.value }))}
                />
              </label>
            </div>
            {isAppwriteConfigured() ? (
              <SecureSubmissionControls
                privacyAccepted={privacyAccepted}
                onPrivacyChange={setPrivacyAccepted}
                captchaToken={captchaToken}
                onCaptchaToken={setCaptchaToken}
                progressPhase=""
              />
            ) : null}
            {error ? <p className="form-error">{error}</p> : null}
            <button className="btn btn-primary" type="submit" disabled={status === "sending"}>
              {status === "sending" ? "Sending…" : "Send message"}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}