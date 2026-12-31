import { PAN_DOCUMENT_LABELS, PAN_NEW_DOCUMENT_KEYS } from "../../data/panApplicationDocuments";
import { PAAM_NEW_PAN_STEPS } from "../../data/paamNewPanSteps";
import { generatePanApplicationPdf } from "../../utils/panApplicationPdf";
import PaamPanWizard from "./PaamPanWizard";

const DOC_LABELS_STEP = {
  aadhar_card: PAN_DOCUMENT_LABELS.aadhar_card,
  dob_proof: PAN_DOCUMENT_LABELS.dob_proof,
  photo: PAN_DOCUMENT_LABELS.photo,
  signature: PAN_DOCUMENT_LABELS.signature,
};

function applicantName(fields) {
  return fields.nameOnCard || [fields.firstName, fields.middleName, fields.surname].filter(Boolean).join(" ");
}

export default function PaamNewPanWizard(props) {
  return (
    <PaamPanWizard
      {...props}
      slug="paam-new-pan"
      steps={PAAM_NEW_PAN_STEPS}
      docKeys={PAN_NEW_DOCUMENT_KEYS}
      docLabelsStep={DOC_LABELS_STEP}
      feeSlug="paam-new-pan"
      applicationType="New PAN card"
      pdfFileName="GCS_PAAM_New_PAN_Preview.pdf"
      generatePdfFn={generatePanApplicationPdf}
      applicantNameFromFields={applicantName}
      previewMode="new"
    />
  );
}