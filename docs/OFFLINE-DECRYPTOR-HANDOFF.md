# Offline decryptor — handoff for trusted operators

**Visual guide (browser):** [OFFLINE-DECRYPTOR-HANDOFF.html](./OFFLINE-DECRYPTOR-HANDOFF.html) — open locally or host internally for operators.

**UI mockups (pick a direction):** [mockups/offline-decryptor-ui-mockups.html](./mockups/offline-decryptor-ui-mockups.html) — Options A / B / C tabs.

Use this when sharing the **GCS Secure Document Manager** with a colleague who has admin access and is allowed to hold the **decryption private key**.

**Do not** host this tool on Vercel or embed it in the public admin SPA. It is a **local file** (`file://`) only.

---

## What you send (two parts)

| Part | Contents | How to send |
|------|-----------|-------------|
| **A — Tool** | `dist-offline/` zip (HTML + JS bundle + checksums) | Email, Drive, USB — **no secret key inside** |
| **B — Key material** | Armored **private** key (`.asc`) + passphrase | **Separate** channel (in person, Signal, phone) |

Never put the private key in Git, GitHub, or the same zip as the tool if you can avoid it.

### Gmail will not attach the normal zip

Google **blocks** zip files that contain **`.js`** (and sometimes `.html`) — your tool is only ~160 KB, but Gmail still rejects `GCS-Offline-Decryptor.zip`.

**Option 1 — Email-safe zip (recommended for Gmail)**

```bash
npm run build:offline-manager
npm run package:offline-email
```

Send **`dist-offline/GCS-Offline-Decryptor-for-email.zip`**. Your friend renames `gcs-secure-document-manager.bundle.js.txt` → `gcs-secure-document-manager.bundle.js` (see `READ-ME-FIRST.txt` in the zip).

**Option 2 — Google Drive**

Upload either zip to **Drive** → right-click **Share** → send the link in Gmail (no attachment).

**Option 3 — WhatsApp / USB**

The original `GCS-Offline-Decryptor.zip` (with `.js` inside) usually sends fine on WhatsApp or a USB stick.

---

## Build the tool (on your PC)

```bash
cd gcsmeeseva
npm install
npm run build:offline-manager
```

Output folder:

```text
dist-offline/
  gcs-secure-document-manager.html      ← open this in Chrome/Edge
  gcs-secure-document-manager.bundle.js ← must stay next to the HTML
  gcs-secure-poc-decrypt.html           ← alias copy (same app)
  gcs-secure-poc-decrypt.bundle.js
  SHA256SUMS.txt                        ← verify integrity after copy
```

**Zip for sharing** (PowerShell example):

```powershell
Compress-Archive -Path dist-offline\gcs-secure-document-manager.html, dist-offline\gcs-secure-document-manager.bundle.js, dist-offline\SHA256SUMS.txt, dist-offline\OFFLINE-DECRYPTOR-GUIDE.md, dist-offline\OFFLINE-DECRYPTOR-HANDOFF.html -DestinationPath dist-offline\GCS-Offline-Decryptor.zip -Force
```

After you build, copy guides into the zip: `OFFLINE-DECRYPTOR-GUIDE.md` (this file) and `OFFLINE-DECRYPTOR-HANDOFF.html` (visual guide from `docs/`).

---

## POC vs production keys (what Vercel has)

| | On **gcsmeeseva.vercel.app** | Offline only |
|---|------------------------------|----------------|
| **Public** `.asc` | Yes — [gcs-recipient-public-key.asc](https://gcsmeeseva.vercel.app/gcs-recipient-public-key.asc) (encrypt only) | — |
| **Fingerprint** | `VITE_RECIPIENT_PUBLIC_KEY_FINGERPRINT` = `E7B7F9DCAD7DFB7BB0D7B1185FE5B9BEF4856B77` (POC) | Must match admin submission row |
| **Private** `.asc` | **No** — never deployed | `npm run export-poc-private-key` → `test/secure-poc/gcs-poc-private-key.asc` |
| **Passphrase** | **No** — never deployed | From key generation; owner shares separately (not in Git/Vercel) |

**Wrong file:** `public/gcs-recipient-public-key.asc` is **public** — the offline tool will error if you use it as the private key.

**Live site today** uses the **Phase 2 POC** pair, not a separate production key yet. Before real ID documents, follow [06-ENCRYPTION.md](./owner-todo/06-ENCRYPTION.md).

---

## POC / dev private key (matches current site POC public key)

Only for **test** data encrypted with the Phase 2 POC public key (`public/gcs-recipient-public-key.asc`).

```bash
npm run export-poc-private-key
```

Creates **gitignored** file: `test/secure-poc/gcs-poc-private-key.asc`

- Fingerprint is printed in the terminal; it must match `VITE_RECIPIENT_PUBLIC_KEY_FINGERPRINT` on the live site.
- Passphrase: whatever was used when keys were generated (`POC_KEY_PASSPHRASE` env, or the default in `scripts/phase2-generate-keys.mjs` on the machine that ran `node scripts/phase2-generate-keys.mjs`).

**Production:** use your **production** private key from [owner-todo/06-ENCRYPTION.md](./owner-todo/06-ENCRYPTION.md), not the POC file.

---

## Steps for your friend (operator)

### 1. Install the tool

1. Unzip `GCS-Offline-Decryptor.zip` to a folder (e.g. `C:\GCS\offline-decryptor\`).
2. Confirm both files sit in the **same folder**:
   - `gcs-secure-document-manager.html`
   - `gcs-secure-document-manager.bundle.js`
3. Optional: compare `SHA256SUMS.txt` with `certutil -hashfile gcs-secure-document-manager.html SHA256` on Windows.

### 2. Download an encrypted submission

1. Open **Admin** → **Submissions** on [gcsmeeseva.vercel.app](https://gcsmeeseva.vercel.app/admin/login).
2. Open a row → **Download encrypted .pgp** (or the downloaded `.zip` / `.txt` variant if that was the upload format).
3. Note the **reference ID** and **Key fingerprint** on the detail page.

### 3. Decrypt offline

1. **Disconnect Wi‑Fi** (recommended) or use a trusted network only to load the page once.
2. Double‑click **`gcs-secure-document-manager.html`** (opens in browser via `file://`).
3. **Encrypted submission:** choose the downloaded `.pgp` (or `.zip` / `.txt` / `.asc`).
4. **Private key:** choose the `.asc` file you received separately (**not** `gcs-recipient-public-key.asc` from the website).
5. Enter **passphrase** → **Decrypt and verify hashes**.
6. Review **Form data** JSON and download attachments from the **Documents** list.
7. When finished → **Clear session** (or close the tab).

### 4. Troubleshooting

| Problem | Fix |
|---------|-----|
| “PUBLIC key” error | You selected the website public key; use the **private** `.asc`. |
| Wrong passphrase | Use the passphrase tied to that key file. |
| Decrypt fails on live submissions | Private key must match the **fingerprint** on the submission row and on the site env var. |
| Blank page | Keep `.html` and `.bundle.js` in the same folder; allow local file access in browser. |
| Script blocked | Use Chrome or Edge; open via `file://`, not from an email preview pane. |

---

## Security reminders

- Only give the private key to people who may legally process customer ID documents.
- Do not upload decrypted files back to Appwrite or public cloud unless your policy allows it.
- Rotate keys and passphrase if a key file is lost or shared too widely.
- Admins without the private key can still **list and download ciphertext** only.

---

## Rebuild after app updates

When submission packaging or crypto changes, run `npm run build:offline-manager` again and send a **new zip** plus updated `SHA256SUMS.txt`.