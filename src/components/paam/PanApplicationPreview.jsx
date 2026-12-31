import { formatApplicationDate } from "../../utils/panApplicationPdf";
import { COMPANY } from "../../data/company";

function ImgPreview({ file, label }) {
  if (!file?.type?.startsWith("image/")) {
    return <div className="pan-preview-empty">{label}</div>;
  }
  const url = URL.createObjectURL(file);
  return <img src={url} alt={label} className="pan-preview-img" />;
}

function parentNameOnCard(fields) {
  if (fields.parentOnCard === "Mother") {
    return [fields.motherFirst, fields.motherMiddle, fields.motherLast].filter(Boolean).join(" ");
  }
  return [fields.fatherFirst, fields.fatherMiddle, fields.fatherLast].filter(Boolean).join(" ");
}

/** On-screen Form 49A–style preview (shown beside PDF iframe on review step). */
export default function PanApplicationPreview({
  fields,
  photoFile,
  signatureFile,
  applicationDate,
  mode = "new",
}) {
  const date = applicationDate || formatApplicationDate();
  const isCorrection = mode === "correction";
  const title = isCorrection ? "Form CSF — Correction preview" : "Form 49A — Application preview";
  return (
    <div className="pan-form-preview">
      <header className="pan-form-preview-head">
        <div>
          <strong>{title}</strong>
          <p className="small muted">Verify before you submit to {COMPANY.email}</p>
        </div>
        <div className="pan-preview-photo">
          <ImgPreview file={photoFile} label="Photo" />
        </div>
      </header>
      <div className="pan-preview-grid">
        {isCorrection ? (
          <>
            <div className="pan-field pan-field-wide">
              <span>Existing PAN</span>
              <div>{fields.existingPan || "—"}</div>
            </div>
            <div className="pan-field pan-field-wide">
              <span>Corrections</span>
              <div>{fields.changeFields || "—"}</div>
            </div>
          </>
        ) : (
          <>
            <div className="pan-field">
              <span>Category</span>
              <div>Individual</div>
            </div>
            <div className="pan-field">
              <span>Application date</span>
              <div>{date}</div>
            </div>
          </>
        )}
        <div className="pan-field pan-field-wide">
          <span>Name as on PAN card</span>
          <div>{fields.nameOnCard || "—"}</div>
        </div>
        <div className="pan-field">
          <span>Date of birth</span>
          <div>{fields.dob || "—"}</div>
        </div>
        <div className="pan-field">
          <span>Gender</span>
          <div>{fields.gender || "—"}</div>
        </div>
        <div className="pan-field pan-field-wide">
          <span>Aadhaar</span>
          <div>{fields.aadhaar || "—"}</div>
        </div>
        <div className="pan-field pan-field-wide">
          <span>Name as per Aadhaar</span>
          <div>{fields.nameOnAadhaar || "—"}</div>
        </div>
        {!isCorrection && fields.parentOnCard ? (
          <div className="pan-field pan-field-wide">
            <span>{fields.parentOnCard === "Mother" ? "Mother" : "Father"} on card</span>
            <div>{parentNameOnCard(fields) || "—"}</div>
          </div>
        ) : null}
        <div className="pan-field">
          <span>Email</span>
          <div>{fields.email || "—"}</div>
        </div>
        <div className="pan-field">
          <span>Mobile</span>
          <div>{fields.mobile || "—"}</div>
        </div>
        <div className="pan-field pan-field-wide">
          <span>Address</span>
          <div>
            {[fields.addressLine1, fields.addressLine2, fields.addressLine3, fields.addressLine4, fields.city, fields.state, fields.country, fields.pincode]
              .filter(Boolean)
              .join(", ") || "—"}
          </div>
        </div>
        {!isCorrection ? (
          <div className="pan-field pan-field-wide">
            <span>Proofs</span>
            <div>
              ID: {fields.proofIdentity || "—"} · Address: {fields.proofAddress || "—"} · DOB: {fields.proofDob || "—"}
            </div>
          </div>
        ) : null}
        <div className="pan-field pan-field-wide pan-signature-box">
          <span>Signature</span>
          <div className="pan-signature-inner">
            <ImgPreview file={signatureFile} label="Signature" />
          </div>
        </div>
      </div>
    </div>
  );
}