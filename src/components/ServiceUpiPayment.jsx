import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import payment, { formatInr } from "../data/payment";
import { buildUpiPayUri } from "../utils/upiPay";

function defaultUpiMethod() {
  return payment.methods.find((m) => m.id === "upi") ?? payment.methods[0];
}

/**
 * PhonePe-style UPI QR with fixed amount and payment note (after form submit).
 */
export default function ServiceUpiPayment({ amount, serviceLabel, referenceId }) {
  const [dataUrl, setDataUrl] = useState("");
  const upi = defaultUpiMethod();
  const payAmount = Number(amount);

  const paymentNote = useMemo(() => {
    const ref = referenceId ? ` ${referenceId}` : "";
    const base = `${serviceLabel || "GCS service"}${ref}`;
    return base.replace(/\s+/g, " ").trim().slice(0, 80);
  }, [serviceLabel, referenceId]);

  useEffect(() => {
    if (!Number.isFinite(payAmount) || payAmount <= 0 || !upi?.upiId) {
      setDataUrl("");
      return;
    }
    let cancelled = false;
    const uri = buildUpiPayUri({
      pa: upi.upiId,
      pn: upi.payeeName,
      am: payAmount,
      tn: paymentNote,
    });
    QRCode.toDataURL(uri, { width: 240, margin: 2, errorCorrectionLevel: "M" })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setDataUrl("");
      });
    return () => {
      cancelled = true;
    };
  }, [payAmount, paymentNote, upi]);

  if (!Number.isFinite(payAmount) || payAmount <= 0 || !upi?.upiId) return null;

  return (
    <div className="upi-pay-card card">
      <h4>Pay {formatInr(payAmount)} via UPI</h4>
      <p className="muted small">
        Scan with PhonePe, Google Pay, Paytm, or any UPI app. Amount and note are pre-filled.
      </p>
      <div className="upi-pay-qr-wrap">
        {dataUrl ? (
          <img src={dataUrl} alt={`UPI QR code to pay ${formatInr(payAmount)}`} className="upi-pay-qr" width={240} height={240} />
        ) : (
          <p className="muted small">Generating QR code…</p>
        )}
      </div>
      <dl className="upi-pay-meta summary-dl">
        <div>
          <dt>UPI ID</dt>
          <dd>
            <code>{upi.upiId}</code>
          </dd>
        </div>
        <div>
          <dt>Payee</dt>
          <dd>{upi.payeeName}</dd>
        </div>
        <div>
          <dt>Amount</dt>
          <dd>{formatInr(payAmount)}</dd>
        </div>
        <div>
          <dt>Note</dt>
          <dd>{paymentNote}</dd>
        </div>
      </dl>
      {upi.instructions ? <p className="muted small">{upi.instructions}</p> : null}
    </div>
  );
}