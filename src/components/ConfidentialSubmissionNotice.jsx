import { CONFIDENTIAL_UNAVAILABLE_MESSAGE, confidentialSubmissionAllowed, isConfidentialSubmission } from "../data/confidentialSubmissions";

export default function ConfidentialSubmissionNotice({ slug, docKeys, fieldDefs, context = "member" }) {
  const confidential = isConfidentialSubmission({ slug, docKeys, fieldDefs, context });
  const open = confidentialSubmissionAllowed(slug, docKeys, context);
  if (!confidential || open) {
    return null;
  }
  return (
    <div className="service-info-banner service-info-banner--warning" role="status">
      {CONFIDENTIAL_UNAVAILABLE_MESSAGE}
    </div>
  );
}