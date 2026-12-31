import {
  handleAbort,
  handleAdminDelete,
  handleAdminBulkDelete,
  handleAdminNotificationRetry,
  handleAdminPatch,
  handleFinalize,
  handlePrepare,
  handleUploadChunk,
} from "./uploadHandlers.js";
import { handleContactSubmit } from "./contactHandlers.js";
import {
  handleServiceSettingsList,
  handleServiceSettingsUpsert,
} from "./serviceSettingsHandlers.js";

const PUBLIC_ACTIONS = new Set([
  "prepare",
  "upload-chunk",
  "finalize",
  "abort",
  "contact-submit",
  "service-settings-list",
]);
const ADMIN_ACTIONS = new Set([
  "admin-delete",
  "admin-delete-bulk",
  "admin-patch",
  "admin-notification-retry",
  "service-settings-upsert",
]);

export default async function ({ req, res, log, error }) {
  try {
    const userId = req.headers["x-appwrite-user-id"];
    const payload = req.bodyJson ?? {};
    const action = payload.action || req.query?.action;

    if (ADMIN_ACTIONS.has(action) && !userId) {
      return res.json({ error: "Unauthorized" }, 401);
    }

    if (!PUBLIC_ACTIONS.has(action) && !ADMIN_ACTIONS.has(action)) {
      return res.json({ error: "Unknown action" }, 400);
    }

    let result;
    switch (action) {
      case "prepare":
        result = await handlePrepare(payload);
        break;
      case "upload-chunk":
        result = await handleUploadChunk(payload);
        break;
      case "finalize":
        result = await handleFinalize(payload, log, error);
        break;
      case "abort":
        result = await handleAbort(payload);
        break;
      case "contact-submit":
        result = await handleContactSubmit(payload, log, error);
        break;
      case "admin-delete":
        result = await handleAdminDelete(payload, userId);
        break;
      case "admin-delete-bulk":
        result = await handleAdminBulkDelete(payload, userId);
        break;
      case "service-settings-list":
        result = await handleServiceSettingsList();
        break;
      case "service-settings-upsert":
        result = await handleServiceSettingsUpsert(payload, userId);
        break;
      case "admin-patch":
        result = await handleAdminPatch(payload, userId);
        break;
      case "admin-notification-retry":
        result = await handleAdminNotificationRetry(payload, userId, log, error);
        break;
      default:
        result = { status: 400, body: { error: "Unknown action" } };
    }

    return res.json(result.body, result.status);
  } catch (err) {
    error(err?.message || String(err));
    return res.json({ error: "Request failed" }, 500);
  }
}