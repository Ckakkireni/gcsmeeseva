import { COMPANY } from "../data/company";

export default function TermsPage() {
  return (
    <section className="section">
      <div className="container narrow card content-card">
        <h1>Terms &amp; Conditions</h1>
        <ul className="legal-list">
          <li>By using {COMPANY.name}, you agree to provide accurate information in all forms and service requests.</li>
          <li>This demo application has no live wallet or payment gateway. All joins and top-ups are requests sent by email.</li>
          <li>Members must comply with UIDAI, Income Tax and telecom regulations when submitting customer data.</li>
          <li>{COMPANY.name} may reject incomplete or suspicious requests and will communicate via {COMPANY.email}.</li>
          <li>Service timelines (e.g. PAN within 2 hours) are targets and depend on verification and partner processing.</li>
          <li>Address: {COMPANY.address}</li>
        </ul>
      </div>
    </section>
  );
}