import ContactChannels from "../ContactChannels";
import { COMPANY } from "../../data/company";
import { useServiceFee } from "../../context/ServiceSettingsContext.jsx";
import { feeAsideText, formatInr } from "../../data/payment";

export default function ApplicationSummaryAside({ applicantName, applicationType, feeSlug = "paam-new-pan" }) {
  const fee = useServiceFee(feeSlug);
  const feeDisplay = feeAsideText(fee) ?? (fee?.amount != null ? formatInr(fee.amount) : "—");
  return (
    <aside className="wizard-aside">
      <div className="card wizard-summary">
        <h3>Application summary</h3>
        <dl className="summary-dl">
          <div>
            <dt>Applicant name</dt>
            <dd>{applicantName || "—"}</dd>
          </div>
          <div>
            <dt>Application type</dt>
            <dd>{applicationType}</dd>
          </div>
          <div>
            <dt>Category</dt>
            <dd>Individual</dd>
          </div>
          <div>
            <dt>Service fee</dt>
            <dd>{feeDisplay}</dd>
          </div>
        </dl>
        <p className="muted small">Pay the service fee via UPI after you submit (QR on the confirmation screen).</p>
      </div>
      <div className="card wizard-info">
        <h4>Important information</h4>
        <ul className="check-list">
          <li>Details must match your Aadhaar and uploaded proofs.</li>
          <li>PAN card is delivered to the address you enter.</li>
          <li>We review every request before forwarding to NSDL PAAM.</li>
          <li>Typical processing: 3–7 working days after payment.</li>
        </ul>
      </div>
      <div className="card wizard-help">
        <h4>Need help?</h4>
        <p className="small muted">
          {COMPANY.hoursShort}. {COMPANY.hoursNote}
        </p>
        <ContactChannels className="contact-channels stack" compact />
      </div>
    </aside>
  );
}