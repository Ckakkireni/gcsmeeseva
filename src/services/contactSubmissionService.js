import { assertAppwriteConfigured, getAppwriteConfig } from "./appwrite/config.js";
import { executeSubmissionFunction } from "./appwrite/functionExec.js";

export function isContactFormConfigured() {
  const c = getAppwriteConfig();
  return Boolean(
    c.endpoint &&
      c.projectId &&
      c.submissionFunctionId &&
      c.hcaptchaSiteKey &&
      c.contactCollectionId,
  );
}

/**
 * @param {{
 *   name: string;
 *   email: string;
 *   phone?: string;
 *   subject?: string;
 *   message: string;
 *   privacyAccepted: boolean;
 *   captchaToken: string;
 * }} input
 */
export async function submitContactEnquiry(input) {
  assertAppwriteConfigured();
  if (!isContactFormConfigured()) {
    throw new Error("Contact form is not configured.");
  }
  if (!input.captchaToken?.trim()) {
    throw new Error("Complete the security check before submitting.");
  }
  if (!input.privacyAccepted) {
    throw new Error("Please accept the privacy notice before submitting.");
  }

  const result = await executeSubmissionFunction({
    action: "contact-submit",
    captchaToken: input.captchaToken,
    privacyAccepted: true,
    name: input.name,
    email: input.email,
    phone: input.phone ?? "",
    subject: input.subject ?? "",
    message: input.message,
  });

  return {
    referenceId: result.referenceId,
    emailSent: Boolean(result.emailSent),
  };
}