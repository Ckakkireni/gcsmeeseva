#!/usr/bin/env node
/**
 * Dry-run validation of required env vars (local .env.local or CI secrets).
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const example = path.join(root, ".env.example");

const FRONTEND_REQUIRED = [
  "VITE_APPWRITE_ENDPOINT",
  "VITE_APPWRITE_PROJECT_ID",
  "VITE_APPWRITE_STORAGE_BUCKET_ID",
  "VITE_APPWRITE_DATABASE_ID",
  "VITE_APPWRITE_SUBMISSIONS_COLLECTION_ID",
  "VITE_APPWRITE_SUBMISSION_FUNCTION_ID",
  "VITE_HCAPTCHA_SITE_KEY",
  "VITE_RECIPIENT_PUBLIC_KEY_FINGERPRINT",
];

const FUNCTION_REQUIRED = [
  "APPWRITE_ENDPOINT",
  "APPWRITE_PROJECT_ID",
  "APPWRITE_API_KEY",
  "APPWRITE_STORAGE_BUCKET_ID",
  "APPWRITE_DATABASE_ID",
  "APPWRITE_SUBMISSIONS_COLLECTION_ID",
  "APPWRITE_ADMIN_TEAM_ID",
  "UPLOAD_AUTHORIZATION_SECRET",
  "HCAPTCHA_SECRET",
];

function loadEnvFile(file) {
  if (!fs.existsSync(file)) return {};
  const out = {};
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m) out[m[1]] = m[2];
  }
  return out;
}

const local = loadEnvFile(path.join(root, ".env.local"));
const env = { ...process.env, ...local };

const missingFrontend = FRONTEND_REQUIRED.filter((k) => !env[k]?.trim());
const dry = process.argv.includes("--frontend-only");

console.log("GCS Appwrite configuration validation");
console.log("Reference:", fs.existsSync(example) ? ".env.example" : "(missing)");

if (missingFrontend.length) {
  console.error("\nMissing frontend (Vercel/local):", missingFrontend.join(", "));
  process.exitCode = 1;
} else {
  console.log("\nFrontend: OK");
}

if (!dry) {
  const missingFn = FUNCTION_REQUIRED.filter((k) => !env[k]?.trim());
  if (missingFn.length) {
    console.warn("\nFunction secrets (set in Appwrite Console, not always in .env.local):");
    console.warn(missingFn.join(", "));
  } else {
    console.log("Function: OK");
  }
  console.log("\nReminder: ADMIN_NOTIFICATION_TARGET_ID and Gmail SMTP live in Appwrite Messaging.");
}