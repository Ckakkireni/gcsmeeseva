# Owner to-do — Vercel

**Site:** [vercel.com](https://vercel.com)

**Readiness checklist (build/tests/CSP/smoke):** [`docs/VERCEL-DEPLOYMENT-READINESS.md`](../VERCEL-DEPLOYMENT-READINESS.md)

**When:** After [Appwrite](./01-APPWRITE.md) resource IDs exist and preferably after [hCaptcha](./02-HCAPTCHA.md) site key is ready. Mirror `.env.local` values here for production.

Public SPA only — **no** Appwrite API key, **no** `HCAPTCHA_SECRET`, **no** Gmail App Password on Vercel.

---

## OWNER-043 – Plan & deployment URL

- [ ] **Activity complete**

Steps:

- [ ] Confirm Vercel plan allows **business** use for GCS.
- [ ] Note production URL (e.g. `https://gcsmeeseva.vercel.app`).
- [ ] Use that host in:
  - [ ] Appwrite Web platform](./01-APPWRITE.md#owner-015--web-platform-hostnames)
  - [ ] hCaptcha allowed domains](./02-HCAPTCHA.md)
  - [ ] Function env `ADMIN_DASHBOARD_URL` → `https://<host>/admin/login`

---

## OWNER-045 – Environment variables

- [x] **Activity complete** *(2026-12-31 via Vercel CLI, Production + Preview)*

Project → **Settings** → **Environment Variables**.

Set for **Production** (and **Preview** if you test preview URLs):

### Appwrite (public)

- [x] `VITE_APPWRITE_ENDPOINT` = `https://sgp.cloud.appwrite.io/v1`
- [x] `VITE_APPWRITE_PROJECT_ID` = `6b2fd0e30010f4cbc199`
- [x] `VITE_APPWRITE_STORAGE_BUCKET_ID` = `6b30bed00018bb7e91ba`
- [x] `VITE_APPWRITE_DATABASE_ID` = `6b30c5b7001876650bd1`
- [x] `VITE_APPWRITE_SUBMISSIONS_COLLECTION_ID` = `6b30c5ee0008615b6805`
- [x] `VITE_APPWRITE_CONTACT_COLLECTION_ID` = `6b30c6f0000ce0001`
- [x] `VITE_APPWRITE_SUBMISSION_FUNCTION_ID` = `6b30fn01securesubapi`
- [x] `VITE_APPWRITE_ADMIN_TEAM_ID` = `6b30d1a0001gcsadmin01`

### hCaptcha (public site key only)

- [x] `VITE_HCAPTCHA_SITE_KEY` = `466cf1bc-65ee-418e-86e2-b0f2c2ee7764` *(mirror `.env.local`)*

### OpenPGP (public fingerprint only)

- [x] `VITE_RECIPIENT_PUBLIC_KEY_FINGERPRINT` — POC dev value or production from [encryption to-do](./06-ENCRYPTION.md)
- [ ] Ensure `public/gcs-recipient-public-key.asc` in the repo matches that key (deployed with the site).

### Upload limits (optional if defaults)

- [x] `VITE_MAX_INDIVIDUAL_FILE_SIZE_MB=20`
- [x] `VITE_MAX_TOTAL_DOCUMENT_SIZE_MB=45`
- [x] `VITE_MAX_DOCUMENT_COUNT=20`

### Deploy

- [x] **Redeploy** production after any env change (Vercel does not inject new env into old deployments).
- [ ] Copy the same `VITE_*` values to local `.env.local` for parity ([local to-do](./05-LOCAL-AND-TESTING.md)).

---

## OWNER-046 – Remove legacy environment variables

- [ ] **Activity complete**

Delete from **all** environments (Production, Preview, Development):

- [ ] Brevo / Sendinblue (`BREVO_*`, etc.)
- [ ] Cloudflare Turnstile (`TURNSTILE_*`, `VITE_TURNSTILE_*`)
- [ ] Worker URL (`VITE_*WORKER*`, secure submit worker)
- [ ] `VITE_SECURE_SUBMISSION_ENABLED` or FormSubmit-related keys
- [ ] Any obsolete email API keys for old submission pipeline

Steps:

- [ ] Settings → Environment Variables → search `BREVO`, `TURNSTILE`, `WORKER`, `FORM`
- [ ] Remove each obsolete entry.
- [ ] Redeploy.
- [ ] Optional: [legacy providers](./07-LEGACY-PROVIDERS.md) OWNER-065 audit.

---

## Verify Vercel deployment

- [ ] Open production URL → member form loads.
- [ ] hCaptcha widget loads (domain allowed).
- [ ] Admin routes `/admin/login` reachable (Appwrite auth after full setup).
- [ ] Browser devtools → no errors about missing `VITE_APPWRITE_*`.

---

## Next

- [Local validate & E2E](./05-LOCAL-AND-TESTING.md) (include OWNER-057 on production URL)  
- [Production encryption](./06-ENCRYPTION.md) before real documents