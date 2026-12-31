# Ganapathi Communications (GCS MeeSeva)

Static React site for **Ganapathi Communication & Services** — citizen and agent service forms (PAN, documents, verification).

**Submissions:** browser-side OpenPGP + JSZip → **Appwrite** private storage (no FormSubmit, no email attachments).

**Docs:** [`docs/APPWRITE-IMPLEMENTATION-PLAN.md`](docs/APPWRITE-IMPLEMENTATION-PLAN.md) · [`docs/APPWRITE-SETUP.md`](docs/APPWRITE-SETUP.md) · offline decrypt: `npm run build:offline-manager`

**Admin:** `/admin/login` (Appwrite Auth, team `gcs-administrators`).

## Run

```bash
npm install
cp .env.example .env.local   # fill Appwrite + hCaptcha + public key fingerprint
npm run dev
```

## Tests

```bash
npm run test:unit
npm run test:e2e
```

Without Appwrite env vars, confidential forms **fail closed** (submit disabled).

## Deploy

- **Vercel:** static SPA; set `VITE_APPWRITE_*` and `VITE_HCAPTCHA_SITE_KEY`.
- **Appwrite:** deploy functions from `appwrite/functions/` (see setup doc).

Revoke legacy Cloudflare Worker, Turnstile, and Brevo keys after cutover.