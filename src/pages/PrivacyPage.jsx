import { COMPANY } from "../data/company";

export default function PrivacyPage() {
  return (
    <section className="section">
      <div className="container narrow card content-card">
        <h1>Privacy Policy</h1>
        <ul className="legal-list">
          <li>
            {COMPANY.name} acknowledges your trust and endeavors to maintain and secure your privacy. We recognize that
            your privacy is important and you have a right to control how your information is collected and used.
          </li>
          <li>
            We may collect name, mobile number, email address, Aadhaar, PAN, address and documents you submit through our
            forms. Information is used only to process your service requests.
          </li>
          <li>
            What we collect: information you enter on this website. You are not obligated to provide data, but services
            cannot be processed without required fields.
          </li>
          <li>
            Information sharing: we do not sell your data. Details are shared only with authorized partners required to
            complete PAN, recharge or verification requests you submit.
          </li>
          <li>
            Contact <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> for privacy questions.
          </li>
        </ul>
      </div>
    </section>
  );
}