#!/usr/bin/env node
/**
 * Provision submissions collection columns per docs/APPWRITE-SETUP.md via Appwrite CLI.
 * Requires: appwrite CLI logged in (`appwrite login --endpoint https://sgp.cloud.appwrite.io/v1`)
 * and appwrite.config.json in repo root (from `appwrite init project`).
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
  collectionId: "6b30c5ee0008615b6805",
};

function loadConfig() {
  if (!fs.existsSync(configPath)) {
    return DEFAULTS;
  }
  const cfg = JSON.parse(fs.readFileSync(configPath, "utf8"));
  return {
    endpoint: cfg.endpoint || DEFAULTS.endpoint,
    projectId: cfg.projectId || DEFAULTS.projectId,
    databaseId: process.env.APPWRITE_DATABASE_ID || DEFAULTS.databaseId,
    collectionId:
      process.env.APPWRITE_SUBMISSIONS_COLLECTION_ID || DEFAULTS.collectionId,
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

const SUBMISSION_STATUS_ELEMENTS = [
  "UPLOAD_PENDING",
  "UPLOADING",
  "AVAILABLE",
  "DOWNLOADED",
  "VERIFIED",
  "DELETE_PENDING",
  "FAILED",
];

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

/** @type {Array<{ kind: string, key: string, args: string[] }>} */
const ATTRIBUTES = [
  { kind: "datetime", key: "createdAt", args: [] },
  { kind: "datetime", key: "expiresAt", args: [] },
  { kind: "datetime", key: "uploadExpiresAt", args: [] },
  { kind: "integer", key: "encryptedFileSize", args: [] },
  { kind: "string", key: "ciphertextHash", args: ["--size", "128"] },
  { kind: "integer", key: "schemaVersion", args: [] },
  { kind: "string", key: "keyFingerprint", args: ["--size", "64"] },
  {
    kind: "enum",
    key: "status",
    args: SUBMISSION_STATUS_ELEMENTS.flatMap((e) => ["--elements", e]),
  },
  { kind: "datetime", key: "downloadedAt", args: [] },
  { kind: "datetime", key: "verifiedAt", args: [] },
  { kind: "integer", key: "expectedEncryptedSize", args: [] },
  { kind: "integer", key: "uploadedBytes", args: [] },
  { kind: "longtext", key: "partFileIds", args: [] },
  {
    kind: "enum",
    key: "notificationStatus",
    args: NOTIFICATION_STATUS_ELEMENTS.flatMap((e) => ["--elements", e]),
  },
  { kind: "string", key: "notificationMessageId", args: ["--size", "128"] },
  { kind: "integer", key: "notificationAttempts", args: [] },
  { kind: "datetime", key: "notificationLastAttemptAt", args: [] },
  { kind: "datetime", key: "notificationNextRetryAt", args: [] },
  { kind: "datetime", key: "notificationSentAt", args: [] },
  { kind: "string", key: "notificationErrorCode", args: ["--size", "64"] },
  { kind: "string", key: "serviceName", args: ["--size", "128"] },
  { kind: "longtext", key: "attachmentSummary", args: [] },
  { kind: "longtext", key: "formFieldsMeta", args: [] },
];

function createCommand(cfg, def) {
  const { databaseId, collectionId } = cfg;
  const base = `appwrite databases create-${def.kind}-attribute --database-id ${databaseId} --collection-id ${collectionId} --key ${def.key} --required=false -f`;
  const extra = def.args.join(" ");
  return `${base} ${extra}`.trim();
}

async function waitForAttributes(cfg, keys, maxAttempts = 60) {
  const listCmd = `appwrite databases list-attributes --database-id ${cfg.databaseId} --collection-id ${cfg.collectionId} -j`;
  for (let i = 0; i < maxAttempts; i++) {
    const { attributes } = runJson(listCmd);
    const byKey = Object.fromEntries(attributes.map((a) => [a.key, a]));
    const pending = keys.filter((k) => {
      const a = byKey[k];
      return !a || a.status !== "available";
    });
    if (pending.length === 0) return;
    console.log(`Waiting for attributes: ${pending.join(", ")} (${i + 1}/${maxAttempts})`);
    await new Promise((r) => setTimeout(r, 2000));
  }
  throw new Error(`Timed out waiting for attributes: ${keys.join(", ")}`);
}

async function main() {
  const cfg = loadConfig();
  console.log("Appwrite submissions schema provision");
  console.log("Database:", cfg.databaseId, "Collection:", cfg.collectionId);

  run(cliBase(cfg));

  const existing = runJson(
    `appwrite databases list-attributes --database-id ${cfg.databaseId} --collection-id ${cfg.collectionId} -j`,
  );
  const have = new Set(existing.attributes.map((a) => a.key));

  const toCreate = ATTRIBUTES.filter((a) => !have.has(a.key));
  if (toCreate.length === 0) {
    console.log("All schema attributes already exist.");
    return;
  }

  console.log(`Creating ${toCreate.length} attribute(s)...`);
  const createdKeys = [];
  for (const def of toCreate) {
    const cmd = createCommand(cfg, def);
    console.log("\n>", cmd);
    try {
      run(cmd);
      createdKeys.push(def.key);
    } catch (e) {
      console.error(`Failed: ${def.key}`, e.message);
      process.exitCode = 1;
    }
  }

  if (createdKeys.length) {
    await waitForAttributes(cfg, createdKeys);
    console.log("\nDone. Columns:", [...have, ...createdKeys].sort().join(", "));
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});