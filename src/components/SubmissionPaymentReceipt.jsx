import { useCallback, useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import payment, { formatInr } from "../data/payment";
import { COMPANY } from "../data/company";
import { buildUpiPayUri, buildUpiPaymentNote } from "../utils/upiPay";
import { formatSubmissionOrderId } from "../utils/submissionOrderId";
import { paymentFollowUpMessage, whatsappChatUrl } from "../utils/whatsapp";

const UPI_APPS = [
  { id: "phonepe", label: "PhonePe", tone: "phonepe" },
  { id: "gpay", label: "GPay", tone: "gpay" },
  { id: "paytm", label: "Paytm", tone: "paytm" },
  { id: "bhim", label: "BHIM", tone: "bhim" },
];

function upiMethod() {
  return payment.methods.find((m) => m.id === "upi") ?? payment.methods[0];
}

/**
 * Post-submit receipt with UPI QR (fixed amount or collect / pay-any when amount is 0).
 */
export default function SubmissionPaymentReceipt({
  serviceName,
  referenceId,
  amount,
  feeDisplayText,
  secure = false,
}) {
  const [qrUrl, setQrUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const upi = upiMethod();
  const payAmount = Number(amount);
  const hasFixedAmount = Number.isFinite(payAmount) && payAmount > 0;
  const orderId = formatSubmissionOrderId(referenceId);

  const paymentNote = useMemo(
    () => buildUpiPaymentNote(serviceName, referenceId),
    [serviceName, referenceId],
  );
  const priceLine =
    feeDisplayText?.trim() ||
    (hasFixedAmount ? formatInr(payAmount) : "Quote on request");

  useEffect(() => {
    if (!upi?.upiId) {
      setQrUrl("");
      return;
    }
    let cancelled = false;
    const uri = buildUpiPayUri({
      pa: upi.upiId,
      pn: upi.payeeName,
      am: hasFixedAmount ? payAmount : undefined,
      tn: paymentNote,
    });
    QRCode.toDataURL(uri, { width: 220, margin: 2, errorCorrectionLevel: "M" })
      .then((url) => {
        if (!cancelled) setQrUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrUrl("");
      });
    return () => {
      cancelled = true;
    };
  }, [upi, hasFixedAmount, payAmount, paymentNote]);

  const copyUpi = useCallback(async () => {
    if (!upi?.upiId) return;
    try {
      await navigator.clipboard.writeText(upi.upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [upi]);

  const waUrl = whatsappChatUrl(paymentFollowUpMessage(serviceName));

  return (
    <div className="submission-receipt card" role="status">
      <div className="submission-receipt__hero">
        <div className="submission-receipt__check" aria-hidden="true">
          ✓
        </div>
        <h3 className="submission-receipt__title">Application submitted successfully</h3>
        <p className="submission-receipt__brand">
          {COMPANY.shortName} MeeSeva – {COMPANY.tagline}
        </p>
      </div>

      <div className="submission-receipt__meta">
        <div className="submission-receipt__row">
          <span className="muted">Order ID</span>
          <strong>{orderId}</strong>
        </div>
        <div className="submission-receipt__row">
          <span className="muted">Service</span>
          <strong>{serviceName}</strong>
        </div>
        {referenceId ? (
          <div className="submission-receipt__row submission-receipt__row--ref">
            <span className="muted">Reference</span>
            <code className="submission-receipt__ref">{referenceId}</code>
          </div>
        ) : null}
      </div>

      <p className="submission-receipt__amount-label">Service fee</p>
      <p className="submission-receipt__amount">{priceLine}</p>
      <div className="submission-receipt__row submission-receipt__row--note">
        <span className="muted">Note in QR</span>
        <span className="submission-receipt__note-text">{paymentNote || "—"}</span>
      </div>
      {!hasFixedAmount ? (
        <p className="muted small submission-receipt__quote-hint">
          Pay the amount our team confirms on WhatsApp, or scan below to open your UPI app (enter amount manually).
        </p>
      ) : null}

      <div className="submission-receipt__qr-panel">
        {qrUrl ? (
          <img
            src={qrUrl}
            alt={hasFixedAmount ? `Pay ${formatInr(payAmount)} via UPI` : "UPI payment QR code"}
            className="submission-receipt__qr"
            width={220}
            height={220}
          />
        ) : (
          <div className="submission-receipt__qr-placeholder muted small">Generating QR code…</div>
        )}
      </div>

      <p className="submission-receipt__scan-title">Scan &amp; Pay using any UPI app</p>
      <div className="submission-receipt__apps" aria-hidden="true">
        {UPI_APPS.map((app) => (
          <span key={app.id} className={`submission-receipt__app submission-receipt__app--${app.tone}`}>
            {app.label}
          </span>
        ))}
      </div>

      <motionlessUpiRow upiId={upi?.upiId} copied={copied} onCopy={copyUpi} />

      {secure && referenceId ? (
        <p className="muted small submission-receipt__encrypt">
          Your data was encrypted in this browser before upload. Quote reference <strong>{referenceId}</strong> on
          WhatsApp with your payment screenshot.
        </p>
      ) : (
        <p className="muted small submission-receipt__encrypt">
          After payment, open WhatsApp and send your <strong>payment screenshot</strong> with this order ID.
        </p>
      )}

      <a className="btn btn-whatsapp submission-receipt__wa" href={waUrl} target="_blank" rel="noopener noreferrer">
        Open WhatsApp
      </a>
      <p className="small muted submission-receipt__support">
        Support {COMPANY.hoursShort}. {COMPANY.hoursNote} Call{" "}
        <a href={`tel:${COMPANY.phoneTel}`}>{COMPANY.phone}</a>.
      </p>
    </div>
  );
}

function motionlessUpiRow({ upiId, copied, onCopy }) {
  if (!upiId) return null;
  return (
    <div className="submission-receipt__upi-row">
      <span className="muted small">UPI ID:</span>
      <code className="submission-receipt__upi-id">{upiId}</code>
      <button type="button" className="btn btn-sm submission-receipt__copy" onClick={onCopy}>
        {copied ? "Copied" : "Copy"}
      </button>
    </div>
  );
}