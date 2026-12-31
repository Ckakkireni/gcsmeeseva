import { useParams } from "react-router-dom";
import ServiceForm from "../../components/ServiceForm";
import { SERVICE_FORMS, HOME_SERVICES } from "../../data/servicesCatalog";
import NotFoundPage from "../NotFoundPage";

export default function ServicePage() {
  const { slug } = useParams();
  const config = SERVICE_FORMS[slug];
  const meta = HOME_SERVICES.find((s) => s.slug === slug);

  if (!config || !meta) return <NotFoundPage />;

  const emailSubject = config.emailSubject ?? config.title;

  return (
    <div className="form-page">
      {meta.image ? <img className="service-page-thumb" src={meta.image} alt="" width={56} height={56} /> : null}
      <h2>{config.title}</h2>
      <ServiceForm slug={slug} formType={emailSubject} config={config} />
    </div>
  );
}