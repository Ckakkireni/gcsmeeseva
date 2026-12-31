import { PAN_CORRECTION_DOCUMENT_KEYS, PAN_DOCUMENT_LABELS } from "../../data/panApplicationDocuments";
import { PAAM_CORRECTION_PAN_STEPS } from "../../data/paamCorrectionPanSteps";
import { generatePanCorrectionPdf } from "../../utils/panApplicationPdf";
import PaamPanWizard from "./PaamPanWizard";

const DOC_LABELS_STEP = {
  aadhar_card: PAN_DOCUMENT_LABELS.aadhar_card,
  dob_proof: PAN_DOCUMENT_LABELS.dob_proof,
  photo: PAN_DOCUMENT_LABELS.photo,
  signature: PAN_DOCUMENT_LABELS.signature,
  existing_pan_card: PAN_DOCUMENT_LABELS.existing_pan_card,
};

function applicantName(fields) {
  return fields.nameOnCard || [fields.firstName, fields.middleName, fields.lastName].filter(Boolean).join(" ");
}

export default function PaamCorrectionPanWizard(props) {
  return (
    <PaamPanWizard
      {...props}
      slug="paam-correction-pan"
      steps={PAAM_CORRECTION_PAN_STEPS}
      docKeys={PAN_CORRECTION_DOCUMENT_KEYS}
      docLabelsStep={DOC_LABELS_STEP}
      feeSlug="paam-correction-pan"
      applicationType="PAN correction"
      pdfFileName="GCS_PAAM_Correction_Preview.pdf"
      generatePdfFn={generatePanCorrectionPdf}
      applicantNameFromFields={applicantName}
      previewMode="correction"
    />
  );
}