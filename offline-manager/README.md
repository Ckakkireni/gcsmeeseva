# GCS Secure Document Manager

**Build:** `npm run build:offline-manager` → `dist-offline/gcs-secure-document-manager.html`

**POC private key (dev only):** `npm run export-poc-private-key` → `test/secure-poc/gcs-poc-private-key.asc` (gitignored). Passphrase: default in `scripts/phase2-generate-keys.mjs` unless you set `POC_KEY_PASSPHRASE` when generating keys.

Do **not** paste `public/gcs-recipient-public-key.asc` into the private key field — that file is **public** only and cannot decrypt.

Open the HTML file from disk (`file://`). Supports outer `.zip` (single inner `.pgp`), binary `.pgp`, and armored `.txt` / `.asc`.

After unlock, the UI shows a **receipt view** (field table, attachment Save buttons, manifest JSON in a collapsible section). Use **Edit** on the compact bar to change files without clearing decrypted content from memory until **Clear session**.

**Share with a trusted operator:** see [`docs/OFFLINE-DECRYPTOR-HANDOFF.md`](../docs/OFFLINE-DECRYPTOR-HANDOFF.md) — build, zip in `dist-offline/GCS-Offline-Decryptor.zip`, and send the private key separately.