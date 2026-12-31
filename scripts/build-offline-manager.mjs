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
    :root { font-family: "Segoe UI", system-ui, sans-serif; color: #0f2744; background: #f4f7fb; }
    body { max-width: 820px; margin: 24px auto; padding: 0 16px 48px; }
    h1 { font-size: 1.35rem; }
    .card { background: #fff; border: 1px solid #d8e0ec; border-radius: 12px; padding: 16px; margin: 12px 0; }
    label { display: block; font-size: 0.9rem; margin: 10px 0 4px; font-weight: 600; }
    input[type=file], input[type=password] { width: 100%; }
    textarea { width: 100%; min-height: 120px; font-family: ui-monospace, monospace; font-size: 0.8rem; }
    button { margin: 12px 8px 0 0; padding: 10px 16px; border-radius: 8px; border: none; font-weight: 600; cursor: pointer; }
    #decryptBtn { background: #1d4ed8; color: #fff; }
    #wipeBtn { background: #e2e8f0; color: #0f2744; }
    pre { background: #f1f5f9; padding: 12px; overflow: auto; font-size: 0.8rem; border-radius: 8px; }
    .err { color: #dc2626; }
    .ok { color: #059669; }
    .doc-list { padding-left: 1.2rem; }
    .muted { color: #5b6b80; font-size: 0.9rem; }
  </style>
</head>
<body>
  <h1>GCS Secure Document Manager</h1>
  <p class="muted">Offline-only: open this file from disk (<code>file://</code>). No network after load. Private keys stay in memory until you clear the session.</p>
  <div class="card">
    <label>Encrypted submission (.zip, .pgp, .txt, .asc)</label>
    <input id="payload" type="file" accept=".zip,.pgp,.txt,.asc" />
    <label>Private key file (.asc) — recommended</label>
    <input id="privateKeyFile" type="file" accept=".asc,.txt,.pgp" />
    <p class="muted">POC dev: run <code>npm run export-poc-private-key</code> then choose <code>test/secure-poc/gcs-poc-private-key.asc</code>. Do <strong>not</strong> use <code>public/gcs-recipient-public-key.asc</code> (public key only).</p>
    <label>Or paste private key (armored)</label>
    <textarea id="privateKey" placeholder="-----BEGIN PGP PRIVATE KEY BLOCK-----"></textarea>
    <label>Passphrase</label>
    <input id="passphrase" type="password" autocomplete="off" />
    <button type="button" id="decryptBtn">Decrypt and verify hashes</button>
    <button type="button" id="wipeBtn">Clear session</button>
    <p id="status"></p>
    <h2>Form data</h2>
    <pre id="fieldsJson" hidden></pre>
    <h2>Documents</h2>
    <div id="documents"></div>
    <h2>Manifest</h2>
    <pre id="output" hidden></pre>
  </div>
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