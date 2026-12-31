#!/usr/bin/env node
/**
 * Gmail and many providers block .zip files that contain .js (and sometimes .html).
 * This builds an email-friendly zip: bundle is renamed to .js.txt + setup instructions.
 */
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = path.resolve(import.meta.dirname, "..");
const srcDir = path.join(root, "dist-offline");
const staging = path.join(srcDir, "_email-staging");
const zipPath = path.join(srcDir, "GCS-Offline-Decryptor-for-email.zip");

const required = [
  "gcs-secure-document-manager.html",
  "gcs-secure-document-manager.bundle.js",
];

for (const name of required) {
  if (!fs.existsSync(path.join(srcDir, name))) {
    console.error("Missing dist-offline build. Run: npm run build:offline-manager");
    process.exit(1);
  }
}

fs.rmSync(staging, { recursive: true, force: true });
fs.mkdirSync(staging, { recursive: true });

fs.copyFileSync(
  path.join(srcDir, "gcs-secure-document-manager.html"),
  path.join(staging, "gcs-secure-document-manager.html"),
);
fs.copyFileSync(
  path.join(srcDir, "gcs-secure-document-manager.bundle.js"),
  path.join(staging, "gcs-secure-document-manager.bundle.js.txt"),
);

for (const extra of [
  "SHA256SUMS.txt",
  "OFFLINE-DECRYPTOR-GUIDE.md",
  "OFFLINE-DECRYPTOR-HANDOFF.html",
]) {
  const p = path.join(srcDir, extra);
  if (fs.existsSync(p)) fs.copyFileSync(p, path.join(staging, extra));
}

const setup = `GCS Offline Decryptor — set up after Gmail download
====================================================

Gmail blocks .js inside zip files, so the script is renamed for email.

1. Unzip this folder to one directory (e.g. C:\\GCS\\offline-decryptor\\).

2. RENAME this file (remove .txt at the end):
     gcs-secure-document-manager.bundle.js.txt
   → gcs-secure-document-manager.bundle.js

3. You must have BOTH files in the same folder:
     gcs-secure-document-manager.html
     gcs-secure-document-manager.bundle.js

4. Open gcs-secure-document-manager.html in Chrome or Edge.

5. Private key (.asc) and passphrase are sent separately — see OFFLINE-DECRYPTOR-HANDOFF.html

If the zip still will not attach, upload GCS-Offline-Decryptor-for-email.zip to Google Drive
and use “Share link” instead of an attachment.
`;

fs.writeFileSync(path.join(staging, "READ-ME-FIRST.txt"), setup, "utf8");

if (fs.existsSync(zipPath)) fs.unlinkSync(zipPath);

if (process.platform === "win32") {
  const psStaging = staging.replace(/'/g, "''");
  const psZip = zipPath.replace(/'/g, "''");
  execSync(
    `powershell -NoProfile -Command "Compress-Archive -Path '${psStaging}\\*' -DestinationPath '${psZip}' -Force"`,
    { stdio: "inherit" },
  );
} else {
  execSync(`cd "${staging}" && zip -r "${zipPath}" .`, { stdio: "inherit" });
}

fs.rmSync(staging, { recursive: true, force: true });
console.log("Wrote", zipPath);
console.log("Recipient renames .bundle.js.txt → .bundle.js before opening the HTML.");