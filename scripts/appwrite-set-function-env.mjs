#!/usr/bin/env node
/**
 * Set function env vars on both GCS functions via CLI.
 * Requires: APPWRITE_API_KEY in environment or .env.local (uncommented line).
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = path.resolve(import.meta.dirname, "..");
const envPath = path.join(root, ".env.local");

function loadLocal() {
  if (!fs.existsSync(envPath)) return {};
  const out = {};
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) out[m[1]] = m[2];
  }
  return out;
}

const local = loadLocal();
const apiKey = process.env.APPWRITE_API_KEY || local.APPWRITE_API_KEY;
if (!apiKey?.trim()) {
  console.error(
    "Missing APPWRITE_API_KEY. Add to .env.local (do not commit) or set in shell, then re-run.",
  );
  process.exit(1);
}

const uploadSecret =
  process.env.UPLOAD_AUTHORIZATION_SECRET ||
  local.UPLOAD_AUTHORIZATION_SECRET ||
  "08f8dc3667b0ad41ecde3841a737ebeaff434900d88a784e07ca9f2c61cc17e7";

const SHARED = {
  APPWRITE_ENDPOINT: "https://sgp.cloud.appwrite.io/v1",
  APPWRITE_PROJECT_ID: "6b2fd0e30010f4cbc199",
  APPWRITE_API_KEY: apiKey.trim(),
  APPWRITE_STORAGE_BUCKET_ID: "6b30bed00018bb7e91ba",
  APPWRITE_DATABASE_ID: "6b30c5b7001876650bd1",
  APPWRITE_SUBMISSIONS_COLLECTION_ID: "6b30c5ee0008615b6805",
  APPWRITE_CONTACT_COLLECTION_ID:
    local.APPWRITE_CONTACT_COLLECTION_ID ||
    process.env.APPWRITE_CONTACT_COLLECTION_ID ||
    local.VITE_APPWRITE_CONTACT_COLLECTION_ID ||
    "6b30c6f0000ce0001",
  APPWRITE_SERVICE_SETTINGS_COLLECTION_ID:
    local.APPWRITE_SERVICE_SETTINGS_COLLECTION_ID ||
    process.env.APPWRITE_SERVICE_SETTINGS_COLLECTION_ID ||
    "6b30c6f200svcset01",
  APPWRITE_ADMIN_TEAM_ID: "6b30d1a0001gcsadmin01",
  RETENTION_DAYS: "7",
  MAX_ENCRYPTED_SUBMISSION_SIZE_MB: "50",
  STORAGE_SOFT_LIMIT_MB: "1500",
  STORAGE_HARD_LIMIT_MB: "1800",
};

const localhostCaptchaBypass =
  local.VITE_HCAPTCHA_BYPASS_LOCALHOST === "true" ||
  local.HCAPTCHA_BYPASS_LOCALHOST === "true"
    ? "true"
    : "";

const API_ONLY = {
  UPLOAD_AUTHORIZATION_SECRET: uploadSecret,
  HCAPTCHA_SECRET: local.HCAPTCHA_SECRET || process.env.HCAPTCHA_SECRET || "",
  HCAPTCHA_BYPASS_LOCALHOST: localhostCaptchaBypass,
  ADMIN_NOTIFICATION_TARGET_ID:
    local.ADMIN_NOTIFICATION_TARGET_ID || process.env.ADMIN_NOTIFICATION_TARGET_ID || "",
  ADMIN_DASHBOARD_URL: "https://gcsmeeseva.vercel.app/admin/login",
  NOTIFICATION_MONTHLY_BUDGET: "800",
};

const FUNCTIONS = {
  "6b30fn01securesubapi": { ...SHARED, ...API_ONLY },
  "6b30fn02securecln": {
    ...SHARED,
    ADMIN_NOTIFICATION_TARGET_ID:
      local.ADMIN_NOTIFICATION_TARGET_ID || process.env.ADMIN_NOTIFICATION_TARGET_ID || "",
  },
};

function createVar(functionId, key, value, secret) {
  if (value === undefined || value === null || String(value).trim() === "") {
    console.warn(`Skip ${functionId} ${key} (empty)`);
    return;
  }
  const args = [
    "functions",
    "create-variable",
    "--function-id",
    functionId,
    "--variable-id",
    "unique()",
    "--key",
    key,
    "--value",
    String(value),
    "-f",
  ];
  if (secret) args.push("--secret");
  execFileSync("appwrite.cmd", args, { stdio: "inherit", shell: true });
}

const SECRET_KEYS = new Set([
  "APPWRITE_API_KEY",
  "UPLOAD_AUTHORIZATION_SECRET",
  "HCAPTCHA_SECRET",
  "ADMIN_NOTIFICATION_TARGET_ID",
]);

for (const [fnId, vars] of Object.entries(FUNCTIONS)) {
  console.log("\n===", fnId, "===");
  for (const [key, value] of Object.entries(vars)) {
    createVar(fnId, key, value, SECRET_KEYS.has(key));
  }
}

console.log("\nDone.");