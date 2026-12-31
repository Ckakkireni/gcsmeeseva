const STATUS_CLASS = {
  AVAILABLE: "admin-pill admin-pill--available",
  DOWNLOADED: "admin-pill admin-pill--downloaded",
  VERIFIED: "admin-pill admin-pill--verified",
  UPLOAD_PENDING: "admin-pill admin-pill--pending",
  UPLOADING: "admin-pill admin-pill--uploading",
  FAILED: "admin-pill admin-pill--failed",
  DELETE_PENDING: "admin-pill admin-pill--pending",
};

export default function SubmissionStatusBadge({ status }) {
  const key = status || "UNKNOWN";
  return <span className={STATUS_CLASS[key] || "admin-pill"}>{key}</span>;
}