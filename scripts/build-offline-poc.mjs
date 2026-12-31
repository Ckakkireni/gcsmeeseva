import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";

const root = path.resolve(import.meta.dirname, "..");
const outDir = path.join(root, "dist-offline");
const bundlePath = path.join(outDir, "gcs-secure-poc-decrypt.bundle.js");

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
  <title>GCS Secure Document Manager — POC</title>
  <style>
    :root { font-family: system-ui, sans-serif; color: #0f2744; background: #f4f7fb; }
    body { max-width: 720px; margin: 24px auto; padding: 0 16px; }
    h1 { font-size: 1.25rem; }
    .card { background: #fff; border: 1px solid #d8e0ec; border-radius: 12px; padding: 16px; margin: 12px 0; }
    label { display: block; font-size: 0.9rem; margin: 10px 0 4px; }
    input[type=file], input[type=password], textarea { width: 100%; }
    textarea { min-height: 120px; font-family: ui-monospace, monospace; font-size: 0.8rem; }
  button { margin-top: 12px; padding: 10px 16px; border-radius: 8px; border: none; background: #1d4ed8; color: #fff; font-weight: 600; cursor: pointer; }
    pre { background: #f1f5f9; padding: 12px; overflow: auto; font-size: 0.8rem; border-radius: 8px; }
    .err { color: #dc2626; }
    .ok { color: #059669; }
  </style>
</head>
<body>
  <h1>GCS Secure Document Manager (offline POC)</h1>
  <p>Open this file from disk (<code>file://</code>). No network requests are made after load.</p>
  <div class="card">
    <label>Encrypted submission (.zip outer wrapper, .pgp, .txt, or .asc)</label>
    <input id="payload" type="file" accept=".zip,.pgp,.txt,.asc" />
    <label>Private key (armored)</label>
    <textarea id="privateKey" placeholder="-----BEGIN PGP PRIVATE KEY BLOCK-----"></textarea>
    <label>Passphrase</label>
    <input id="passphrase" type="password" autocomplete="off" />
    <button type="button" id="decryptBtn">Decrypt in browser</button>
    <p id="status"></p>
    <pre id="output" hidden></pre>
  </div>
  <script src="./gcs-secure-poc-decrypt.bundle.js"></script>
</body>
</html>`;

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, "gcs-secure-poc-decrypt.html"), html);
console.log("Built dist-offline/gcs-secure-poc-decrypt.html");