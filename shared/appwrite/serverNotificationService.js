import { Client, Messaging, Query } from "node-appwrite";
import {
  deterministicMessageId,
  formatNotificationBody,
  formatNotificationSubject,
} from "./notificationTemplate.js";

const NOTIFICATION_STATUSES = {
  PENDING: "PENDING",
  PROCESSING: "PROCESSING",
  SUBMITTED: "SUBMITTED",
  SENT: "SENT",
  FAILED: "FAILED",
  RETRY_PENDING: "RETRY_PENDING",
  QUOTA_SKIPPED: "QUOTA_SKIPPED",
  CONFIGURATION_REQUIRED: "CONFIGURATION_REQUIRED",
};

function requireEnv(name) {
  const v = process.env[name];
  if (!v?.trim()) throw new Error(`Missing ${name}`);
  return v.trim();
}

function messagingClient() {
  return new Client()
    .setEndpoint(requireEnv("APPWRITE_ENDPOINT"))
    .setProject(requireEnv("APPWRITE_PROJECT_ID"))
    .setKey(requireEnv("APPWRITE_API_KEY"));
}

async function countNotificationsThisMonth(databases, dbId, collectionId) {
  const start = new Date();
  start.setUTCDate(1);
  start.setUTCHours(0, 0, 0, 0);
  const page = await databases.listDocuments(dbId, collectionId, [
    Query.greaterThanEqual("notificationSentAt", start.toISOString()),
    Query.limit(1),
  ]);
  return page.total;
}

export async function processSubmissionNotification(databases, dbId, collectionId, doc, log, error) {
  const targetId = process.env.ADMIN_NOTIFICATION_TARGET_ID?.trim();
  const dashboardUrl =
    process.env.ADMIN_DASHBOARD_URL?.trim() || "https://gcsmeeseva.vercel.app/admin/login";
  const budget = Number(process.env.NOTIFICATION_MONTHLY_BUDGET || 800);
  const maxAttempts = Number(process.env.NOTIFICATION_MAX_ATTEMPTS || 3);
  const timezone = process.env.BUSINESS_TIMEZONE || "Asia/Kolkata";

  if (!targetId) {
    await databases.updateDocument(dbId, collectionId, doc.$id, {
      notificationStatus: NOTIFICATION_STATUSES.CONFIGURATION_REQUIRED,
      notificationLastAttemptAt: new Date().toISOString(),
    });
    return { skipped: true, reason: "CONFIGURATION_REQUIRED" };
  }

  const attempts = Number(doc.notificationAttempts) || 0;
  if (attempts >= maxAttempts) {
    await databases.updateDocument(dbId, collectionId, doc.$id, {
      notificationStatus: NOTIFICATION_STATUSES.FAILED,
    });
    return { skipped: true, reason: "MAX_ATTEMPTS" };
  }

  if (["SENT", "SUBMITTED", "PROCESSING"].includes(doc.notificationStatus)) {
    return { skipped: true, reason: "ALREADY_HANDLED" };
  }

  const sentThisMonth = await countNotificationsThisMonth(databases, dbId, collectionId);
  if (sentThisMonth >= budget) {
    await databases.updateDocument(dbId, collectionId, doc.$id, {
      notificationStatus: NOTIFICATION_STATUSES.QUOTA_SKIPPED,
      notificationLastAttemptAt: new Date().toISOString(),
    });
    return { skipped: true, reason: "QUOTA_SKIPPED" };
  }

  const messageId = deterministicMessageId(doc.submissionId);
  const subject = formatNotificationSubject({
    submissionId: doc.submissionId,
    serviceName: doc.serviceName,
  });
  const content = formatNotificationBody({
    submissionId: doc.submissionId,
    serviceName: doc.serviceName,
    submittedAtIso: doc.createdAt,
    encryptedFileSize: doc.encryptedFileSize,
    expiresAtIso: doc.expiresAt,
    dashboardUrl,
    timezone,
  });

  await databases.updateDocument(dbId, collectionId, doc.$id, {
    notificationStatus: NOTIFICATION_STATUSES.PROCESSING,
    notificationAttempts: attempts + 1,
    notificationLastAttemptAt: new Date().toISOString(),
    notificationMessageId: messageId,
  });

  try {
    const messaging = new Messaging(messagingClient());
    const result = await messaging.createEmail(messageId, subject, content, undefined, undefined, [
      targetId,
    ]);

    await databases.updateDocument(dbId, collectionId, doc.$id, {
      notificationStatus: NOTIFICATION_STATUSES.SUBMITTED,
      notificationSentAt: new Date().toISOString(),
      notificationMessageId: result.$id || messageId,
      notificationErrorCode: "",
    });
    log?.(`notification submitted for ${doc.submissionId}`);
    return { ok: true };
  } catch (e) {
    const code = sanitizeErrorCode(e);
    const retryMinutes = Number(process.env.NOTIFICATION_RETRY_INTERVAL_MINUTES || 60);
    const nextRetry = new Date(Date.now() + retryMinutes * 60 * 1000).toISOString();
    await databases
      .updateDocument(dbId, collectionId, doc.$id, {
        notificationStatus: NOTIFICATION_STATUSES.RETRY_PENDING,
        notificationErrorCode: code,
        notificationNextRetryAt: nextRetry,
      })
      .catch(() => {});
    error?.(`notification failed: ${code}`);
    return { ok: false, code };
  }
}

export async function retryEligibleNotifications(databases, dbId, collectionId, log, error) {
  const now = new Date().toISOString();
  const page = await databases.listDocuments(dbId, collectionId, [
    Query.equal("status", "AVAILABLE"),
    Query.equal("notificationStatus", "RETRY_PENDING"),
    Query.lessThanEqual("notificationNextRetryAt", now),
    Query.limit(20),
  ]);
  let retried = 0;
  for (const doc of page.documents) {
    await processSubmissionNotification(databases, dbId, collectionId, doc, log, error);
    retried += 1;
  }
  return retried;
}

function sanitizeErrorCode(err) {
  const msg = String(err?.message || err || "MESSAGING_ERROR");
  if (msg.includes("quota")) return "QUOTA";
  if (msg.includes("SMTP") || msg.includes("smtp")) return "SMTP";
  if (msg.includes("target")) return "TARGET";
  return "MESSAGING_ERROR";
}

export { NOTIFICATION_STATUSES };