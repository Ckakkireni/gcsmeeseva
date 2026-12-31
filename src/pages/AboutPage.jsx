import { COMPANY } from "../data/company";

export default function AboutPage() {
  return (
    <section className="section">
      <div className="container narrow card content-card">
        <h1>About Us</h1>
        <p>
          {COMPANY.name} ({COMPANY.shortName}) is an all-in-one services portal for PAN, recharge, documents and
          verification. We focus on reliable customer support and transparent email-based request handling across India.
        </p>
        <p>
          We operate {COMPANY.hours.toLowerCase()}. {COMPANY.hoursNote} For urgent help call{" "}
          <a href={`tel:${COMPANY.phoneTel}`}>{COMPANY.phone}</a> or write to{" "}
          <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
        </p>
        <h2>Got a Question About {COMPANY.name}?</h2>
        <p>
          {COMPANY.shortName} offers PAN assistance, multi-recharge requests and verification support through one service
          panel on this website.
        </p>
      </div>
    </section>
  );
}