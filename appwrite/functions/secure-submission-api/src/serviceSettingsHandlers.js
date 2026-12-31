import { Query } from "node-appwrite";
import { Databases } from "node-appwrite";
import { adminClient, assertAdmin, requireEnv } from "./uploadHandlers.js";

function collectionId() {
  return requireEnv("APPWRITE_SERVICE_SETTINGS_COLLECTION_ID");
}

export async function handleServiceSettingsList() {
  const databases = new Databases(adminClient());
  const dbId = requireEnv("APPWRITE_DATABASE_ID");
  const col = collectionId();
  const all = [];
  let offset = 0;
  const limit = 100;
  for (;;) {
    const page = await databases.listDocuments(dbId, col, [
      Query.limit(limit),
      Query.offset(offset),
      Query.orderAsc("serviceSlug"),
    ]);
    all.push(...page.documents);
    if (page.documents.length < limit) break;
    offset += limit;
  }
  const items = all.map((doc) => ({
    serviceSlug: doc.serviceSlug,
    label: doc.label ?? "",
    amountInr: Number(doc.amountInr) || 0,
    enabled: doc.enabled !== false,
    updatedAt: doc.updatedAt ?? null,
  }));
  return { status: 200, body: { items } };
}

export async function handleServiceSettingsUpsert(body, userId) {
  await assertAdmin(userId);
  const rows = Array.isArray(body.items) ? body.items : [];
  if (!rows.length) return { status: 400, body: { error: "Missing items" } };

  const databases = new Databases(adminClient());
  const dbId = requireEnv("APPWRITE_DATABASE_ID");
  const col = collectionId();
  const now = new Date().toISOString();
  const saved = [];

  for (const row of rows) {
    const serviceSlug = String(row.serviceSlug || "").trim();
    if (!serviceSlug || serviceSlug.length > 64) continue;
    const label = String(row.label ?? "").slice(0, 200);
    const amountInr = Math.max(0, Math.floor(Number(row.amountInr) || 0));
    const enabled = row.enabled !== false;
    const data = { serviceSlug, label, amountInr, enabled, updatedAt: now };
    const docId = serviceSlug.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 36);

    try {
      const doc = await databases.updateDocument(dbId, col, docId, data);
      saved.push(doc.serviceSlug);
    } catch {
      const doc = await databases.createDocument(dbId, col, docId, data);
      saved.push(doc.serviceSlug);
    }
  }

  return { status: 200, body: { saved: saved.length, serviceSlugs: saved } };
}