#!/usr/bin/env node
/**
 * Provision contact-enquiries collection (plaintext contact form).
 * Create collection in Console first if missing, or use default ID below.
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const configPath = path.join(root, "appwrite.config.json");

const DEFAULTS = {
  endpoint: "https://sgp.cloud.appwrite.io/v1",
  projectId: "6b2fd0e30010f4cbc199",
  databaseId: "6b30c5b7001876650bd1",
  collectionId: "6b30c6f0000ce0001",
  adminTeamId: "6b30d1a0001gcsadmin01",
};

function loadConfig() {
  if (!fs.existsSync(configPath)) return DEFAULTS;
  const cfg = JSON.parse(fs.readFileSync(configPath, "utf8"));
  return {
    endpoint: cfg.endpoint || DEFAULTS.endpoint,
    projectId: cfg.projectId || DEFAULTS.projectId,
    databaseId: process.env.APPWRITE_DATABASE_ID || DEFAULTS.databaseId,
    collectionId: process.env.APPWRITE_CONTACT_COLLECTION_ID || DEFAULTS.collectionId,
    adminTeamId: process.env.APPWRITE_ADMIN_TEAM_ID || DEFAULTS.adminTeamId,
  };
}

function run(cmd) {
  execSync(cmd, { stdio: "inherit", cwd: root, shell: true });
}

function runJson(cmd) {
  const out = execSync(cmd, { cwd: root, shell: true, encoding: "utf8" });
  return JSON.parse(out);
}

function cliBase(cfg) {
  return `appwrite client --endpoint ${cfg.endpoint} --project-id ${cfg.projectId}`;
}

const NOTIFICATION_STATUS_ELEMENTS = [
  "PENDING",
  "PROCESSING",
  "SUBMITTED",
  "SENT",
  "FAILED",
  "RETRY_PENDING",
  "QUOTA_SKIPPED",
  "CONFIGURATION_REQUIRED",
];

/** @type {Array<{ kind: string; key: string; args: string[] }>} */
const ATTRIBUTES = [
  { kind: "datetime", key: "createdAt", args: [] },
  { kind: "string", key: "enquiryId", args: ["--size", "32"] },
  { kind: "string", key: "name", args: ["--size", "128"] },
  { kind: "string", key: "email", args: ["--size", "256"] },
  { kind: "string", key: "phone", args: ["--size", "32"] },
  { kind: "string", key: "subject", args: ["--size", "200"] },
  { kind: "longtext", key: "message", args: [] },
  {
    kind: "enum",
    key: "notificationStatus",
    args: NOTIFICATION_STATUS_ELEMENTS.flatMap((e) => ["--elements", e]),
  },
  { kind: "datetime", key: "notificationSentAt", args: [] },
  { kind: "string", key: "notificationMessageId", args: ["--size", "128"] },
  { kind: "string", key: "notificationErrorCode", args: ["--size", "64"] },
];

function createCommand(cfg, def) {
  const { databaseId, collectionId } = cfg;
  const base = `appwrite databases create-${def.kind}-attribute --database-id ${databaseId} --collection-id ${collectionId} --key ${def.key} --required=false -f`;
  return `${base} ${def.args.join(" ")}`.trim();
}

async function ensureCollection(cfg) {
  try {
    runJson(
      `appwrite databases get-collection --database-id ${cfg.databaseId} --collection-id ${cfg.collectionId} -j`,
    );
    return;
  } catch {
    console.log("Creating collection contact-enquiries…");
    const team = cfg.adminTeamId;
    run(
      `${cliBase(cfg)} && appwrite databases create-collection --database-id ${cfg.databaseId} --collection-id ${cfg.collectionId} --name "contact-enquiries" --document-security --permissions "read(\\"team:${team}\\")" --permissions "update(\\"team:${team}\\")" --permissions "delete(\\"team:${team}\\")" -f`,
    );
  }
}

async function waitForAttributes(cfg, keys, maxAttempts = 60) {
  const listCmd = `appwrite databases list-attributes --database-id ${cfg.databaseId} --collection-id ${cfg.collectionId} -j`;
  for (let i = 0; i < maxAttempts; i++) {
    const { attributes } = runJson(listCmd);
    const byKey = Object.fromEntries(attributes.map((a) => [a.key, a]));
    const pending = keys.filter((k) => !byKey[k] || byKey[k].status !== "available");
    if (pending.length === 0) return;
    console.log(`Waiting for attributes: ${pending.join(", ")}`);
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error(`Timed out waiting for attributes: ${keys.join(", ")}`);
}

async function main() {
  const cfg = loadConfig();
  console.log("Contact enquiries schema provision");
  console.log("Database:", cfg.databaseId, "Collection:", cfg.collectionId);
  console.log("\nAdd to .env.local and function env:");
  console.log(`VITE_APPWRITE_CONTACT_COLLECTION_ID=${cfg.collectionId}`);
  console.log(`APPWRITE_CONTACT_COLLECTION_ID=${cfg.collectionId}`);

  run(cliBase(cfg));
  await ensureCollection(cfg);

  const existing = runJson(
    `appwrite databases list-attributes --database-id ${cfg.databaseId} --collection-id ${cfg.collectionId} -j`,
  );
  const have = new Set(existing.attributes.map((a) => a.key));
  const toCreate = ATTRIBUTES.filter((a) => !have.has(a.key));
  if (!toCreate.length) {
    console.log("All contact attributes already exist.");
    return;
  }
  const createdKeys = [];
  for (const def of toCreate) {
    console.log("\n>", createCommand(cfg, def));
    run(createCommand(cfg, def));
    createdKeys.push(def.key);
  }
  await waitForAttributes(cfg, createdKeys);
  console.log("\nDone.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});