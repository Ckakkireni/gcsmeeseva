import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";
import crypto from "node:crypto";

const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "dist-offline");
const bundleName = "gcs-secure-document-manager.bundle.js";
const bundlePath = path.join(outDir, bundleName);

await build({
  entryPoints: [path.join(root, "offline-manager", "app.js")],
  bundle: true,
  format: "iife",
  platform: "browser",
  target: "es2022",
  outfile: bundlePath,
  minify: true,
  legalComments: "none",
});

const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; img-src 'self' blob:; connect-src 'none';" />
  <title>GCS Secure Document Manager</title>
  <style>
    :root {
      font-family: "Segoe UI", system-ui, sans-serif;
      color: #0f2744;
      background: #f4f7fb;
      --line: #d8e0ec;
      --primary: #1d4ed8;
      --ok: #059669;
      --ok-soft: #d1fae5;
      --danger: #dc2626;
      --muted: #5b6b80;
    }
    body { max-width: 560px; margin: 24px auto; padding: 0 16px 48px; }
    h1 { font-size: 1.35rem; margin: 0 0 8px; }
    .card {
      background: #fff;
      border: 1px solid var(--line);
      border-radius: 14px;
      padding: 18px 20px;
      margin: 12px 0;
    }
    label { display: block; font-size: 0.88rem; margin: 12px 0 4px; font-weight: 600; }
    input[type=file], input[type=password] { width: 100%; }
    textarea {
      width: 100%;
      min-height: 100px;
      font-family: ui-monospace, monospace;
      font-size: 0.8rem;
    }
    .btn {
      display: inline-block;
      margin: 12px 8px 0 0;
      padding: 10px 16px;
      border-radius: 8px;
      border: none;
      font-weight: 600;
      cursor: pointer;
      font-size: 0.9rem;
      text-decoration: none;
    }
    .btn-primary { background: var(--primary); color: #fff; }
    .btn-ghost { background: #e2e8f0; color: #0f2744; }
    .btn-sm { margin: 0; padding: 6px 12px; font-size: 0.82rem; }
    #decryptBtn { background: var(--primary); color: #fff; }
    pre {
      background: #f1f5f9;
      padding: 12px;
      overflow: auto;
      font-size: 0.75rem;
      border-radius: 8px;
      max-height: 280px;
    }
    .err { color: var(--danger); font-size: 0.9rem; }
    .muted { color: var(--muted); font-size: 0.88rem; }
  .compact-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: #f1f5f9;
      border: 1px solid var(--line);
      border-radius: 10px;
      padding: 10px 14px;
      margin: 12px 0;
      font-size: 0.85rem;
      color: var(--muted);
    }
    .link-btn {
      background: none;
      border: none;
      color: var(--primary);
      font-weight: 600;
      cursor: pointer;
      font-size: 0.85rem;
      padding: 4px 8px;
    }
    .receipt-success {
      background: var(--ok-soft);
      border: 1px solid #6ee7b7;
      border-radius: 10px;
      padding: 12px 14px;
      margin-bottom: 14px;
      font-size: 0.88rem;
      line-height: 1.45;
    }
    .receipt-success strong { color: var(--ok); }
    table.fields-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 0.88rem;
    }
    .fields-table th,
    .fields-table td {
      border: 1px solid var(--line);
      padding: 8px 10px;
      text-align: left;
      vertical-align: top;
    }
    .fields-table th { background: #f8fafc; font-weight: 600; }
    .attachments-title {
      font-size: 0.9rem;
      font-weight: 700;
      margin: 16px 0 8px;
    }
    .doc-card {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border: 1px solid var(--line);
      border-radius: 8px;
      margin-bottom: 8px;
      font-size: 0.88rem;
    }
    details.technical { font-size: 0.85rem; margin-top: 14px; color: var(--muted); }
    details.technical summary { cursor: pointer; font-weight: 600; color: #0f2744; }
  </style>
</head>
<body>
  <h1>GCS Secure Document Manager</h1>
  <p class="muted">Offline-only: open from disk (<code>file://</code>). No network after load. Private keys stay in memory until you clear the session.</p>

  <section id="compactBar" class="compact-bar" hidden>
    <span id="compactSummary">.pgp + key loaded</span>
    <button type="button" id="editUnlockBtn" class="link-btn">Edit</button>
  </section>

  <section id="unlockPanel" class="card">
    <label for="payload">Encrypted submission (.zip, .pgp, .txt, .asc)</label>
    <input id="payload" type="file" accept=".zip,.pgp,.txt,.asc" />
    <label for="privateKeyFile">Private key file (.asc) — recommended</label>
    <input id="privateKeyFile" type="file" accept=".asc,.txt,.pgp" />
    <p class="muted">POC dev: run <code>npm run export-poc-private-key</code> then choose <code>test/secure-poc/gcs-poc-private-key.asc</code>. Do <strong>not</strong> use <code>public/gcs-recipient-public-key.asc</code> (public key only).</p>
    <label for="privateKey">Or paste private key (armored)</label>
    <textarea id="privateKey" placeholder="-----BEGIN PGP PRIVATE KEY BLOCK-----"></textarea>
    <label for="passphrase">Passphrase</label>
    <input id="passphrase" type="password" autocomplete="off" />
    <button type="button" id="decryptBtn" class="btn btn-primary">Unlock &amp; review</button>
  </section>

  <section id="receiptPanel" class="card" hidden>
    <div id="receiptBanner" class="receipt-success"></div>
    <table id="fieldsTable" class="fields-table" aria-label="Submission fields"></table>
    <p class="attachments-title">Attachments</p>
    <div id="documents"></div>
    <details class="technical">
      <summary>Technical manifest (JSON)</summary>
      <pre id="technicalJson"></pre>
    </details>
    <button type="button" id="wipeBtn" class="btn btn-ghost">Clear session</button>
  </section>

  <p id="status"></p>
  <script src="./${bundleName}"></script>
</body>
</html>`;

fs.mkdirSync(outDir, { recursive: true });
const htmlPath = path.join(outDir, "gcs-secure-document-manager.html");
fs.writeFileSync(htmlPath, html);
fs.writeFileSync(path.join(outDir, "gcs-secure-poc-decrypt.html"), html);
fs.copyFileSync(bundlePath, path.join(outDir, "gcs-secure-poc-decrypt.bundle.js"));

const hash = crypto.createHash("sha256").update(fs.readFileSync(htmlPath)).digest("hex");
fs.writeFileSync(
  path.join(outDir, "SHA256SUMS.txt"),
  `${hash}  gcs-secure-document-manager.html\n${crypto.createHash("sha256").update(fs.readFileSync(bundlePath)).digest("hex")}  ${bundleName}\n`,
);

console.log("Built", htmlPath);
console.log("SHA-256", hash);