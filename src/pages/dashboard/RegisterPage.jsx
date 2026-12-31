import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import StateDistrictSelect from "../../components/StateDistrictSelect";
import DocumentUploadField from "../../components/DocumentUploadField";
import PaymentDetails from "../../components/PaymentDetails";
import FormSuccessPanel from "../../components/FormSuccessPanel";
import SecureSubmissionControls from "../../components/SecureSubmissionControls";
import { USER_TYPES, COMPANY } from "../../data/company";
import { getPackagePayment } from "../../data/payment";
import {
  CONFIDENTIAL_UNAVAILABLE_MESSAGE,
  confidentialSubmissionAllowed,
} from "../../data/confidentialSubmissions";
import { uploadLimits } from "../../config/uploadLimits.js";
import { isAppwriteConfigured } from "../../services/appwrite/config.js";
import { submitSecureEncryptedPackage } from "../../services/secureSubmissionService";
import { DOCUMENT_ACCEPT, isAllowedDocumentFile, formatBytes } from "../../utils/attachments";

const EMAIL_SUBJECT = "New Member Registration";
const REGISTRATION_DOC_KEYS = ["pan", "aadhar", "passport", "paymentProof"];

const DOC_KEYS = [
  { key: "pan", label: "PAN card" },
  { key: "aadhar", label: "Aadhar card" },
  { key: "passport", label: "Passport / ID proof" },
];

export default function RegisterPage() {
  const [params] = useSearchParams();
  const packageId = params.get("package") ?? "";

  const [form, setForm] = useState({
    name: "",
    shopName: "",
    mobile: "",
    email: "",
    aadhaar: "",
    pan: "",
    address: "",
    pinCode: "",
    state: "",
    district: "",
    userType: "",
    packageInterest: packageId,
    paymentMode: "UPI",
    transactionId: "",
    amountPaid: "",
  });
  const [docs, setDocs] = useState({ pan: [], aadhar: [], passport: [], paymentProof: [] });
  const [docErrors, setDocErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [secureReferenceId, setSecureReferenceId] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [progressPhase, setProgressPhase] = useState("");

  const secureOpen = confidentialSubmissionAllowed("member-registration", REGISTRATION_DOC_KEYS, "member");
  const pkg = useMemo(() => getPackagePayment(form.packageInterest || "retailer"), [form.packageInterest]);
  const set = (key, value) => setForm((p) => ({ ...p, [key]: value }));

  const addDoc = (key) => (event) => {
    const picked = Array.from(event.target.files ?? []);
    event.target.value = "";
    for (const file of picked) {
      if (!isAllowedDocumentFile(file) || file.size > uploadLimits.maxFileBytes) {
        setDocErrors((p) => ({ ...p, [key]: `Invalid file (max ${formatBytes(uploadLimits.maxFileBytes)}).` }));
        return;
      }
    }
    setDocErrors((p) => ({ ...p, [key]: "" }));
    setDocs((p) => ({ ...p, [key]: [...p[key], ...picked].slice(0, uploadLimits.maxFilesPerGroup) }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!secureOpen) {
      setStatus("error");
      setError(CONFIDENTIAL_UNAVAILABLE_MESSAGE);
      return;
    }
    if (pkg?.amount > 0 && !form.transactionId.trim()) {
      setStatus("error");
      setError("Payment UTR / transaction ID is required for paid packages.");
      return;
    }
    if (!privacyAccepted || !captchaToken) {
      setStatus("error");
      setError("Accept the privacy notice and complete the security check.");
      return;
    }
    setStatus("sending");
    try {
      const result = await submitSecureEncryptedPackage({
        serviceName: EMAIL_SUBJECT,
        fields: {
          Name: form.name,
          "Shop Name": form.shopName,
          Mobile: form.mobile,
          Email: form.email,
          Aadhaar: form.aadhaar,
          PAN: form.pan,
          Address: form.address,
          "PIN Code": form.pinCode,
          State: form.state,
          District: form.district,
          "User Type": form.userType,
          "Package Interest": form.packageInterest || "retailer",
          "Expected joining amount (INR)": pkg ? String(pkg.amount) : "0",
          "Amount paid (INR)": form.amountPaid || String(pkg?.amount ?? 0),
          "Payment mode": form.paymentMode,
          "Transaction ID / UTR": form.transactionId || "N/A",
        },
        docKeys: REGISTRATION_DOC_KEYS,
        docs,
        privacyAccepted,
        captchaToken,
        onProgress: setProgressPhase,
      });
      setSecureReferenceId(result.referenceId);
      setStatus("success");
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Registration failed.");
    }
  };

  if (status === "success") {
    return (
      <div className="dash-split">
        <FormSuccessPanel
          serviceName={EMAIL_SUBJECT}
          secureReferenceId={secureReferenceId}
          paymentAmount={pkg?.amount}
        />
        <PaymentDetails amount={pkg?.amount} amountLabel={pkg?.title} note={pkg?.note} />
      </div>
    );
  }

  return (
    <div className="dash-split">
      <form className="card form-card" onSubmit={onSubmit}>
        <h2>{EMAIL_SUBJECT}</h2>
        {!isAppwriteConfigured() ? (
          <p className="service-info-banner service-info-banner--warning" role="status">
            {CONFIDENTIAL_UNAVAILABLE_MESSAGE}
          </p>
        ) : null}
        <p className="muted">Activation is processed after secure submission review by {COMPANY.email}.</p>
        <div className="form-grid">
          <label className="field">
            <span>Name *</span>
            <input required value={form.name} onChange={(e) => set("name", e.target.value)} />
          </label>
          <label className="field">
            <span>Shop Name *</span>
            <input required value={form.shopName} onChange={(e) => set("shopName", e.target.value)} />
          </label>
          <label className="field">
            <span>Mobile *</span>
            <input required value={form.mobile} onChange={(e) => set("mobile", e.target.value)} />
          </label>
          <label className="field">
            <span>Email *</span>
            <input type="email" required value={form.email} onChange={(e) => set("email", e.target.value)} />
          </label>
          <label className="field">
            <span>Aadhaar *</span>
            <input required value={form.aadhaar} onChange={(e) => set("aadhaar", e.target.value)} />
          </label>
          <label className="field">
            <span>PAN *</span>
            <input required value={form.pan} onChange={(e) => set("pan", e.target.value)} />
          </label>
          <label className="field field-full">
            <span>Address *</span>
            <textarea required value={form.address} onChange={(e) => set("address", e.target.value)} rows={3} />
          </label>
          <label className="field">
            <span>PIN Code *</span>
            <input required value={form.pinCode} onChange={(e) => set("pinCode", e.target.value)} />
          </label>
          <StateDistrictSelect
            state={form.state}
            district={form.district}
            onStateChange={(v) => set("state", v)}
            onDistrictChange={(v) => set("district", v)}
          />
          <label className="field">
            <span>User Type *</span>
            <select required value={form.userType} onChange={(e) => set("userType", e.target.value)}>
              <option value="">Select</option>
              {USER_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          {pkg?.amount > 0 ? (
            <>
              <label className="field">
                <span>Payment mode</span>
                <select value={form.paymentMode} onChange={(e) => set("paymentMode", e.target.value)}>
                  <option value="UPI">UPI</option>
                  <option value="Bank">Bank transfer</option>
                </select>
              </label>
              <label className="field">
                <span>Transaction ID / UTR *</span>
                <input value={form.transactionId} onChange={(e) => set("transactionId", e.target.value)} />
              </label>
              <label className="field">
                <span>Amount paid (INR)</span>
                <input value={form.amountPaid} onChange={(e) => set("amountPaid", e.target.value)} />
              </label>
              <DocumentUploadField
                id="reg-payment-proof"
                label="Payment proof"
                files={docs.paymentProof}
                accept={DOCUMENT_ACCEPT}
                maxFiles={uploadLimits.maxFilesPerGroup}
                maxFileBytes={uploadLimits.maxFileBytes}
                onAdd={addDoc("paymentProof")}
                onRemove={(i) => setDocs((p) => ({ ...p, paymentProof: p.paymentProof.filter((_, idx) => idx !== i) }))}
                error={docErrors.paymentProof}
              />
            </>
          ) : null}
          <div className="field-full document-upload-grid">
            {DOC_KEYS.map((d) => (
              <DocumentUploadField
                key={d.key}
                id={`reg-${d.key}`}
                label={d.label}
                files={docs[d.key]}
                accept={DOCUMENT_ACCEPT}
                maxFiles={uploadLimits.maxFilesPerGroup}
                maxFileBytes={uploadLimits.maxFileBytes}
                onAdd={addDoc(d.key)}
                onRemove={(i) => setDocs((p) => ({ ...p, [d.key]: p[d.key].filter((_, idx) => idx !== i) }))}
                error={docErrors[d.key]}
              />
            ))}
          </div>
        </div>
        {secureOpen ? (
          <SecureSubmissionControls
            privacyAccepted={privacyAccepted}
            onPrivacyChange={setPrivacyAccepted}
            captchaToken={captchaToken}
            onCaptchaToken={setCaptchaToken}
            progressPhase={progressPhase}
          />
        ) : null}
        {error ? <p className="form-error">{error}</p> : null}
        <button
          className="btn btn-primary"
          type="submit"
          disabled={status === "sending" || !secureOpen || !privacyAccepted || !captchaToken}
        >
          {status === "sending" ? "Sending…" : "Submit application"}
        </button>
      </form>
      <PaymentDetails amount={pkg?.amount} amountLabel={pkg?.title} note={pkg?.note} />
    </div>
  );
}