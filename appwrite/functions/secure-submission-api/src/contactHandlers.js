import crypto from "node:crypto";
import { Client, Databases, ID, Messaging, Permission, Role } from "node-appwrite";
import { verifyHcaptcha } from "./hcaptcha.js";
import {
  contactMessageId,
  formatContactEmailBody,
  formatContactEmailSubject,
} from "../../../../shared/appwrite/contactNotificationTemplate.js";
import { adminClient, requireEnv } from "./uploadHandlers.js";

function randomEnquiryId() {
  const bytes = new Uint8Array(8);
  crypto.randomFillSync(bytes);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function clampText(value, max) {
  return String(value ?? "")
    .trim()
    .slice(0, max);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function messagingClient() {
  return new Messaging(
    new Client()
      .setEndpoint(requireEnv("APPWRITE_ENDPOINT"))
      .setProject(requireEnv("APPWRITE_PROJECT_ID"))
      .setKey(requireEnv("APPWRITE_API_KEY")),
  );
}

export async function handleContactSubmit(body, log, error) {
  const captcha = await verifyHcaptcha(body.captchaToken, process.env.HCAPTCHA_SECRET);
  if (!captcha.ok) return { status: 400, body: { error: captcha.error } };

  const collectionId = process.env.APPWRITE_CONTACT_COLLECTION_ID?.trim();
  if (!collectionId) {
    return { status: 503, body: { error: "Contact form is not configured on the server." } };
  }

  const name = clampText(body.name, 128);
  const email = clampText(body.email, 256).toLowerCase();
  const phone = clampText(body.phone, 32);
  const subject = clampText(body.subject, 200);
  const message = clampText(body.message, 8000);

  if (!name || !email || !message) {
    return { status: 400, body: { error: "Name, email, and message are required." } };
  }
  if (!isValidEmail(email)) {
    return { status: 400, body: { error: "Invalid email address." } };
  }
  if (!body.privacyAccepted) {
    return { status: 400, body: { error: "Privacy notice must be accepted." } };
  }

  const dbId = requireEnv("APPWRITE_DATABASE_ID");
  const teamId = requireEnv("APPWRITE_ADMIN_TEAM_ID");
  const databases = new Databases(adminClient());
  const now = new Date().toISOString();
  const enquiryId = randomEnquiryId();

  const doc = await databases.createDocument(
    dbId,
    collectionId,
    ID.custom(enquiryId),
    {
      enquiryId,
      createdAt: now,
      name,
      email,
      phone,
      subject,
      message,
      notificationStatus: "PENDING",
      notificationSentAt: null,
      notificationMessageId: "",
      notificationErrorCode: "",
    },
    [
      Permission.read(Role.team(teamId)),
      Permission.update(Role.team(teamId)),
      Permission.delete(Role.team(teamId)),
    ],
  );

  const targetId = process.env.ADMIN_NOTIFICATION_TARGET_ID?.trim();
  if (!targetId) {
    await databases.updateDocument(dbId, collectionId, doc.$id, {
      notificationStatus: "CONFIGURATION_REQUIRED",
    });
    return { status: 200, body: { referenceId: enquiryId, emailSent: false } };
  }

  const timezone = process.env.BUSINESS_TIMEZONE || "Asia/Kolkata";
  const messageId = contactMessageId(enquiryId);
  const mailSubject = formatContactEmailSubject({
    enquiryId,
    subject,
    name,
    email,
    phone,
    message,
    createdAtIso: now,
  });
  const mailBody = formatContactEmailBody({
    enquiryId,
    createdAtIso: now,
    name,
    email,
    phone,
    subject,
    message,
    timezone,
  });

  try {
    const messaging = messagingClient();
    const result = await messaging.createEmail(messageId, mailSubject, mailBody, undefined, undefined, [
      targetId,
    ]);
    await databases.updateDocument(dbId, collectionId, doc.$id, {
      notificationStatus: "SUBMITTED",
      notificationSentAt: new Date().toISOString(),
      notificationMessageId: result.$id || messageId,
      notificationErrorCode: "",
    });
    log?.(`contact notification sent for ${enquiryId}`);
    return { status: 200, body: { referenceId: enquiryId, emailSent: true } };
  } catch (e) {
    error?.(e?.message || String(e));
    const code = String(e?.code || e?.type || "SEND_FAILED").slice(0, 64);
    await databases.updateDocument(dbId, collectionId, doc.$id, {
      notificationStatus: "FAILED",
      notificationErrorCode: code,
    });
    return { status: 200, body: { referenceId: enquiryId, emailSent: false } };
  }
}