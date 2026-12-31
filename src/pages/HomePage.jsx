import { Link } from "react-router-dom";
import ContactChannels from "../components/ContactChannels";
import { COMPANY, STATS } from "../data/company";
import { HOME_SERVICES } from "../data/servicesCatalog";
import { ASSETS } from "../data/assets";

const steps = [
  { n: "01", title: "Pick a service", text: "Open Our Services and choose PAN, documents, recharge or verification." },
  { n: "02", title: "Fill the form", text: "Enter details and attach documents where needed." },
  { n: "03", title: "Submit & WhatsApp", text: "Submit the form, then share your payment screenshot on WhatsApp after payment is completed." },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <span className="pill">{COMPANY.shortName} · {COMPANY.tagline}</span>
            <h1>Get Paperless PAN Card within 24 Hours</h1>
            <p className="lead">
              Aadhaar-based instant PAN with e-KYC OTP or Biometric — plus recharge, document and verification services on
              {` ${COMPANY.name}.`}
            </p>
            <div className="hero-actions">
              <Link className="btn btn-primary" to="/dashboard">
                Our Services
              </Link>
              <Link className="btn btn-outline" to="/contact">
                Contact us
              </Link>
            </div>
          </div>
          <div className="hero-visual">
            <img
              className="hero-illustration"
              src={ASSETS.heroIllustration}
              alt="Digital government services portal — PAN, certificates, utilities, and citizen services"
              width={1024}
              height={576}
              fetchPriority="high"
            />
            <div className="hero-panel card">
              <h3>e-KYC PAN &amp; more</h3>
              <p className="muted">One place for citizen services</p>
              <div className="stat-grid">
                {STATS.map((s) => (
                  <div key={s.label}>
                    <strong>{s.value}</strong>
                    <span>{s.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="services">
        <div className="container">
          <header className="section-head">
            <span className="pill">Our Services</span>
            <h2>Everything you need in one platform</h2>
            <p>PAN, tax consultant, documents and verification — available {COMPANY.hoursShort}.</p>
          </header>
          <div className="service-grid">
            {HOME_SERVICES.map((s) => (
              <article className="card service-card" key={s.slug}>
                <img className="service-thumb" src={s.image} alt="" width={56} height={56} />
                <h3>{s.title}</h3>
                <p>{s.description}</p>
                <Link to={`/dashboard/services/${s.slug}`}>Open service form →</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-muted">
        <div className="container">
          <header className="section-head">
            <span className="pill">How It Works</span>
            <h2>Three simple steps</h2>
          </header>
          <div className="steps">
            {steps.map((step) => (
              <article key={step.n} className="card step-card">
                <span className="step-no">{step.n}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container b2b-grid">
          <div>
            <span className="pill">Why {COMPANY.shortName}</span>
            <h2>Trusted service requests across India</h2>
            <p>
              {COMPANY.name} helps you apply for PAN, verify documents, and request recharges with phone and WhatsApp
              support {COMPANY.hoursShort}.
            </p>
            <ul className="check-list">
              <li>Pan-India service catalog</li>
              <li>Clear forms with document uploads</li>
              <li>Support on {COMPANY.phone}</li>
            </ul>
            <Link className="btn btn-primary" to="/dashboard">
              Browse services
            </Link>
          </div>
          <div className="card network-card">
            <img src={ASSETS.logo} alt="" width={72} height={72} className="network-logo" />
            <p>
              Service panel · {COMPANY.hours} {COMPANY.hoursNote}
            </p>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container card cta-card">
          <h2>Questions about {COMPANY.shortName}?</h2>
          <p>Call or email using below details.</p>
          <div className="cta-row">
            <a className="btn btn-outline" href={`tel:${COMPANY.phoneTel}`}>
              Call -  {COMPANY.phone}
            </a>
            <a className="btn btn-primary" href={`mailto:${COMPANY.email}`}>
              Email - {COMPANY.email}
            </a>
            <Link className="btn btn-outline" to="/contact">
              Contact form
            </Link>
            <ContactChannels className="contact-channels inline-wrap" compact />
          </div>
        </div>
      </section>
    </>
  );
}