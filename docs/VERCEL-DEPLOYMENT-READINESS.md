# Vercel deployment readiness (GCS MeeSeva)

**Production URL (target):** `https://gcsmeeseva.vercel.app`  
**Last automated check:** 2026-12-31 (local CI-style validation)

## Automated checks (repo)

| Check | Command | Result (2026-12-31) |
| --- | --- | --- |
| Frontend env parity vs `.env.example` | `npm run appwrite:validate -- --frontend-only` | **OK** (from `.env.local`) |
| Production build | `npm run build` | **OK** |
| Unit tests | `npm run test:unit` | **31 passed** |
| CSP aligned with Appwrite + hCaptcha | `vercel.json` | **Updated** (removed Turnstile / FormSubmit / Worker) |

**Vercel env:** OWNER-045 `VITE_*` variables set on **Production + Preview** (2026-12-31). `VITE_HCAPTCHA_BYPASS_LOCALHOST` was **not** added.

**Latest local code:** Production deploy via `vercel deploy --prod` 2026-12-31 → `https://gcsmeeseva.vercel.app` (deployment `dpl_GokC2uA7aUd7qwMaVY1Ewb8F7nQg`).

## Owner checklist before / after deploy

### 1. Vercel environment variables (Production)

Copy from `.env.local` (see [owner-todo/04-VERCEL.md](./owner-todo/04-VERCEL.md)):

| Variable | Required | Notes |
| --- | --- | --- |
| `VITE_APPWRITE_ENDPOINT` | Yes | `https://sgp.cloud.appwrite.io/v1` |
| `VITE_APPWRITE_PROJECT_ID` | Yes | |
| `VITE_APPWRITE_STORAGE_BUCKET_ID` | Yes | |
| `VITE_APPWRITE_DATABASE_ID` | Yes | |
| `VITE_APPWRITE_SUBMISSIONS_COLLECTION_ID` | Yes | |
| `VITE_APPWRITE_SUBMISSION_FUNCTION_ID` | Yes | `secure-submission-api` |
| `VITE_APPWRITE_ADMIN_TEAM_ID` | Yes (admin) | |
| `VITE_HCAPTCHA_SITE_KEY` | Yes | Public site key only |
| `VITE_RECIPIENT_PUBLIC_KEY_FINGERPRINT` | Yes | Must match `public/gcs-recipient-public-key.asc` |
| `VITE_APPWRITE_CONTACT_COLLECTION_ID` | If contact form used | Optional in validate script; set if contact page is live |
| `VITE_MAX_*` upload limits | Optional | Defaults in `.env.example` |

**Do not set on Vercel:** `VITE_HCAPTCHA_BYPASS_LOCALHOST`, `APPWRITE_API_KEY`, `HCAPTCHA_SECRET`, Gmail App Password.

**After any env change:** trigger a **new production deployment** (Vercel does not inject new env into old builds).

### 2. Cross-origin / platform

- [ ] Appwrite **Web platform** includes `gcsmeeseva.vercel.app` (and custom domain if any).
- [ ] hCaptcha site **allowed domains** includes production host (and `*.vercel.app` if you test previews).
- [ ] Appwrite function `ADMIN_DASHBOARD_URL` → `https://gcsmeeseva.vercel.app/admin/login`.

### 3. Encryption (POC vs production)

Current bundled public key (`public/gcs-recipient-public-key.asc`) is **Phase 2 POC** suitable for testing. Before accepting real Aadhaar/PAN/passport on production, complete [owner-todo/06-ENCRYPTION.md](./owner-todo/06-ENCRYPTION.md) and update fingerprint + `.asc` on Vercel.

### 4. Appwrite backend (not Vercel)

Submissions, admin pricing, and captcha verify depend on deployed functions and collections. Service pricing uses `service-settings` collection and `APPWRITE_SERVICE_SETTINGS_COLLECTION_ID` on **secure-submission-api** (see [APPWRITE-SETUP.md](./APPWRITE-SETUP.md)).

## Production smoke tests (manual)

On `https://gcsmeeseva.vercel.app` (or preview URL):

1. Home and a **member service form** load; fee text matches admin pricing where configured.
2. **hCaptcha** widget renders (no CSP errors in console).
3. **Submit application** with test data → reference ID + **SubmissionPaymentReceipt** (UPI QR with amount or collect flow).
4. **Admin** `/admin/login` → sign in → dashboard, submissions list, **service pricing** save (no “Unknown action”).
5. Console: no blocked requests to `sgp.cloud.appwrite.io` or `hcaptcha.com`.

Optional: `npm run test:e2e` against production URL if Playwright base URL is configured.

## Content-Security-Policy (`vercel.json`)

Production CSP must allow:

- **Appwrite API:** `connect-src` → `https://sgp.cloud.appwrite.io` (and `wss://` if realtime is used).
- **hCaptcha:** `script-src` `js.hcaptcha.com`, `frame-src` `*.hcaptcha.com`, `connect-src` `hcaptcha.com` / `*.hcaptcha.com`.
- **Google Fonts:** unchanged (`fonts.googleapis.com`, `fonts.gstatic.com`).
- **QR / receipts:** `img-src` `data:` and `blob:`.

Legacy entries (Cloudflare Turnstile, `workers.dev`, FormSubmit) are **removed** — the app uses Appwrite + hCaptcha only.

## Related docs

- [owner-todo/04-VERCEL.md](./owner-todo/04-VERCEL.md) — step-by-step owner tasks  
- [owner-todo/05-LOCAL-AND-TESTING.md](./owner-todo/05-LOCAL-AND-TESTING.md) — local E2E before prod  
- [SECURITY.md](./SECURITY.md) — no plaintext ID on server  