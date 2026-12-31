import { Link } from "react-router-dom";
import payment, { formatInr, getPackagePayment } from "../data/payment";

const packageIds = ["distributor", "master-distributor"];

const FEATURES = {
  distributor: [
    "Unlimited Retailers",
    "NSDL E-KYC PAN Card",
    "UTI E-KYC PAN Card",
    "Multi Recharge",
    "PAN Card Find",
    "Email-based service panel & high margin",
    "24/7 Billing",
  ],
  "master-distributor": [
    "Unlimited Distributors",
    "NSDL E-KYC PAN Card",
    "UTI E-KYC PAN Card",
    "Multi Recharge",
    "PAN Card Find",
    "Email-based service panel & high margin",
    "24/7 Billing",
  ],
};

export default function PartnersPage() {
  return (
    <section className="section">
      <div className="container">
        <header className="section-head center">
          <span className="pill">Business Partners</span>
          <h2>Choose your package</h2>
          <p>{payment.displayNote} Submit joining request by email — no online payment gateway.</p>
        </header>
        <div className="package-grid">
          {packageIds.map((id) => {
            const pkg = getPackagePayment(id);
            return (
              <article className={`card package-card${id === "master-distributor" ? " popular" : ""}`} key={id}>
                {id === "master-distributor" ? <span className="tag-pop">Most Popular</span> : null}
                <h3>{pkg.title}</h3>
                <p className="price">{formatInr(pkg.amount)}</p>
                <ul>
                  {FEATURES[id].map((f) => (
                    <li key={f}>{f}</li>
                  ))}
                </ul>
                <Link className="btn btn-primary" to={`/dashboard/register?package=${id}`}>
                  Join — email request
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}