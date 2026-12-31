import SubmissionPaymentReceipt from "./SubmissionPaymentReceipt";
import { useServiceFee } from "../context/ServiceSettingsContext.jsx";
import { COMPANY } from "../data/company";
import { feeAsideText, formatRsFeeAmount } from "../data/payment";
import { paymentFollowUpMessage, whatsappChatUrl } from "../utils/whatsapp";

export default function FormSuccessPanel({
  serviceName,
  secureReferenceId,
  variant = "secure",
  feeSlug,
  paymentAmount,
}) {
  const fee = useServiceFee(feeSlug);
  const amountOverride =
    paymentAmount != null && Number.isFinite(Number(paymentAmount)) ? Number(paymentAmount) : null;
  const amount = amountOverride != null ? amountOverride : (fee?.amount ?? 0);
  /** Same text as service page sidebar / form fee (Appwrite + payment.json). */
  const feeDisplayText =
    amountOverride != null && amountOverride > 0
      ? formatRsFeeAmount(amountOverride)
      : feeAsideText(fee);
  const isContact = variant === "contact";
  const secure = Boolean(secureReferenceId) && !isContact;

  if (isContact) {
    const waUrl = whatsappChatUrl(paymentFollowUpMessage(serviceName));
    return (
      <div className="form-success-panel" role="status">
        <h3>Message sent</h3>
        <p>
          Thank you. Your <strong>{serviceName}</strong> details have been received.
        </p>
        {secureReferenceId ? (
          <p className="small form-activation-note">
            Reference: <strong>{secureReferenceId}</strong>. We received your message and notified our team by email.
          </p>
        ) : null}
        <a className="btn btn-whatsapp" href={waUrl} target="_blank" rel="noopener noreferrer">
          Open WhatsApp
        </a>
        <p className="small muted">
          Support {COMPANY.hoursShort}. {COMPANY.hoursNote}
        </p>
      </div>
    );
  }

  return (
    <SubmissionPaymentReceipt
      serviceName={serviceName}
      referenceId={secureReferenceId}
      amount={amount}
      feeDisplayText={feeDisplayText}
      secure={secure}
    />
  );
}