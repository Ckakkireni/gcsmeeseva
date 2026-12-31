import payment, { formatInr } from "../data/payment";

export default function PaymentDetails({ amount, amountLabel, note }) {
  return (
    <aside className="card payment-card">
      <h3>Payment details</h3>
      <p className="muted small">{payment.displayNote}</p>
      {amountLabel ? <p className="payment-amount-label">{amountLabel}</p> : null}
      {typeof amount === "number" ? <p className="payment-amount">{formatInr(amount)}</p> : null}
      {note ? <p className="muted small">{note}</p> : null}
      <ul className="payment-methods">
        {payment.methods.map((method) => (
          <li key={method.id}>
            <strong>{method.label}</strong>
            {method.upiId ? (
              <span>
                {method.payeeName} · UPI: <code>{method.upiId}</code>
              </span>
            ) : null}
            {method.accountNumber ? (
              <span>
                {method.accountName} · A/C {method.accountNumber} · IFSC {method.ifsc} · {method.branch}
              </span>
            ) : null}
            {method.instructions ? <span className="muted small">{method.instructions}</span> : null}
          </li>
        ))}
      </ul>
    </aside>
  );
}