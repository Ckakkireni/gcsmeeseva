function env(name) {
  const v = import.meta.env[name];
  return typeof v === "string" ? v.trim() : "";
}

export function getAppwriteConfig() {
  return {
    endpoint: env("VITE_APPWRITE_ENDPOINT"),
    projectId: env("VITE_APPWRITE_PROJECT_ID"),
    bucketId: env("VITE_APPWRITE_STORAGE_BUCKET_ID"),
    databaseId: env("VITE_APPWRITE_DATABASE_ID"),
    submissionsCollectionId: env("VITE_APPWRITE_SUBMISSIONS_COLLECTION_ID"),
    submissionFunctionId: env("VITE_APPWRITE_SUBMISSION_FUNCTION_ID"),
    adminTeamId: env("VITE_APPWRITE_ADMIN_TEAM_ID"),
    contactCollectionId: env("VITE_APPWRITE_CONTACT_COLLECTION_ID"),
    hcaptchaSiteKey: env("VITE_HCAPTCHA_SITE_KEY"),
    publicKeyFingerprint: env("VITE_RECIPIENT_PUBLIC_KEY_FINGERPRINT"),
  };
}

export function isAppwriteConfigured() {
  const c = getAppwriteConfig();
  return Boolean(
    c.endpoint &&
      c.projectId &&
      c.bucketId &&
      c.databaseId &&
      c.submissionsCollectionId &&
      c.submissionFunctionId &&
      c.hcaptchaSiteKey,
  );
}

export function assertAppwriteConfigured() {
  if (!isAppwriteConfigured()) {
    throw new Error(
      "Secure submission is not configured. Set Appwrite and hCaptcha environment variables.",
    );
  }
}