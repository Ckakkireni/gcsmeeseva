# GCS Secure Document Manager

**Build:** `npm run build:offline-manager` → `dist-offline/gcs-secure-document-manager.html`

**POC private key (dev only):** `npm run export-poc-private-key` → `test/secure-poc/gcs-poc-private-key.asc` (gitignored). Passphrase: default in `scripts/phase2-generate-keys.mjs` unless you set `POC_KEY_PASSPHRASE` when generating keys.

Do **not** paste `public/gcs-recipient-public-key.asc` into the private key field — that file is **public** only and cannot decrypt.

Open the HTML file from disk (`file://`). Supports outer `.zip` (single inner `.pgp`), binary `.pgp`, and armored `.txt` / `.asc`.

Production single-file release will extend this UI (preview, downloads, session isolation).