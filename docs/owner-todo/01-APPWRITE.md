# Owner to-do — Appwrite Cloud

**Console:** [cloud.appwrite.io](https://cloud.appwrite.io)  
**API endpoint (Singapore):** `https://sgp.cloud.appwrite.io/v1`  
**Project ID:** `6b2fd0e30010f4cbc199`  

| Resource | ID |
|----------|-----|
| Bucket `secure-submissions` | `6b30bed00018bb7e91ba` |
| Database `gcs-secure` | `6b30c5b7001876650bd1` |
| Collection `submissions` | `6b30c5ee0008615b6805` |
| Collection `contact-enquiries` (plaintext contact form) | `6b30c6f0000ce0001` |
| Team `gcs-administrators` | `6b30d1a0001gcsadmin01` |
| Function `secure-submission-api` | `6b30fn01securesubapi` |
| Function `secure-submission-cleanup` | `6b30fn02securecln` |

Deep reference: [`docs/APPWRITE-SETUP.md`](../APPWRITE-SETUP.md)

**CLI helpers (repo):** `npm run appwrite:provision-schema` · `npm run appwrite:provision-contact-schema` · `npm run appwrite:bundle-functions` · `npm run appwrite:set-function-env`

---

## Progress summary (2026-12-27)

| ID | Status | Notes |
|----|--------|--------|
| OWNER-001 | Done (CLI + prior) | Account / org |
| OWNER-002 | **Website only** | Console account MFA |
| OWNER-003 | Done | Project + name `gcs-meeseva` |
| OWNER-004 | Done | Singapore |
| OWNER-005 | **Website only** | Confirm Free plan / billing |
| OWNER-008 | Done (key exists) | API key `gcs-functions-production` — secret on functions via CLI |
| OWNER-009 | Done | Bucket, DB, collection, **all columns**, collection permissions |
| OWNER-010 | Done (verify) | Bucket: file security on, 50 MB, `$permissions: []` |
| OWNER-011 | Partial (CLI) | Anonymous/magic-url/OTP/invites/phone **disabled**; tighten public sign-up in Console if needed |
| OWNER-012 | **Website (you)** | Create admin user in Console |
| OWNER-013 | Done | Team created — add members after OWNER-012 |
| OWNER-014 | **Website / admin** | MFA on admin user after login works |
| OWNER-015 | Done | Platforms `localhost`, `gcsmeeseva.vercel.app` |
| OWNER-017 | Done | API function deployed (`node-22`) |
| OWNER-018 | Done | Cleanup deployed; **60 min interval** (Free tier — no cron) |
| OWNER-019 | Done | Shared env on both functions (CLI) |
| OWNER-020 | Done (CLI verify) | `UPLOAD_AUTHORIZATION_SECRET`, `HCAPTCHA_SECRET`, `ADMIN_NOTIFICATION_TARGET_ID` on api (+ cleanup target) |
| OWNER-024–030 | **Website + Gmail** | See [03-GOOGLE-GMAIL.md](./03-GOOGLE-GMAIL.md) — not CLI |

Legend: **Done** = completed via CLI or already true in project. **Website only** = no reliable CLI / owner confirmation.

---

## OWNER-001 – Account & organization

- [x] **Activity complete**

- [x] Sign up / sign in at Appwrite Cloud.
- [x] Organization for GCS.
- [x] Read [`docs/FREE-TIER-LIMITS.md`](../FREE-TIER-LIMITS.md) — **website / owner**.
- [x] Calendar reminder for project inactivity — **owner**.

---

## OWNER-002 – Console MFA (your Appwrite login)

- [x] **Activity complete** — **website only**

- [x] Account → Security → enable MFA.
- [x] Save recovery codes.
- [x] Log in once with MFA.

---

## OWNER-003 – Project

- [x] **Activity complete**

- [x] Project ID `6b2fd0e30010f4cbc199`.
- [x] Display name `gcs-meeseva`.

---

## OWNER-004 – Data region

- [x] **Activity complete**

- [x] Region Singapore; endpoint `https://sgp.cloud.appwrite.io/v1`.

---

## OWNER-005 – Free plan fit

- [x] **Activity complete** — **website only**

- [x] Billing → confirm **Free** plan.
- [x] Exactly **two** functions deployed (api + cleanup).

---

## OWNER-008 – Server API key

- [x] **Activity complete**

- [x] Key `gcs-functions-production` (ID `6b30be80003a3b152d40`) with required scopes (incl. `documents.read/write`, `rows.read/write` for TablesDB).
- [x] Secret applied to both functions via `npm run appwrite:set-function-env` (from `.env.local`).
- [x] Not in Vercel / Git.

---

## OWNER-009 – Storage, database, collection

- [x] **Activity complete**

### Bucket `secure-submissions`

- [x] ID `6b30bed00018bb7e91ba`.
- [x] File security **enabled** (`fileSecurity: true`).
- [x] Max file size **50 MB**.
- [x] IDs in `.env.local`.

### Database & collection

- [x] Database `6b30c5b7001876650bd1`, collection `6b30c5ee0008615b6805`.
- [x] All attributes via `npm run appwrite:provision-schema`.

### Collection permissions (CLI)

- [x] Read / update / delete: `team:6b30d1a0001gcsadmin01` (script: `scripts/appwrite-set-collection-permissions.mjs`).
- [x] No create for clients (function uses API key).

---

## OWNER-010 – Bucket permissions (critical)

- [x] **Activity complete**

- [x] Bucket `$permissions: []` (no guest/user access at bucket level).
- [x] **Anonymous** auth disabled (CLI).
- [x] Uploads only via `secure-submission-api`.

---

## OWNER-011 – Disable public sign-up

- [x] **Activity complete** — **partial**

CLI disabled: anonymous, invites, magic-url, email-otp, phone.

- [x] In Console → Auth → confirm **public registration** is off if the UI still allows self-sign-up with email/password.

---

## OWNER-012 – Administrator users

- [x] **Activity complete** — **you: website**

- [x] Auth → Users → create admin (email + password).
- [x] Do not share passwords in chat.

---

## OWNER-013 – Team `gcs-administrators`

- [x] **Activity complete** (team exists)

- [x] Team ID `6b30d1a0001gcsadmin01` in `.env.local` (`VITE_APPWRITE_ADMIN_TEAM_ID`).
- [ ] After OWNER-012: add admin user to team (Console or `appwrite teams create-membership`).

---

## OWNER-014 – MFA on admin users

- [ ] **Activity complete** — **after admin login works**

- [ ] Admin enrolls MFA at first login or via Console.

---

## OWNER-015 – Web platform hostnames

- [x] **Activity complete**

- [x] `localhost` (platform `gcs-web-local`).
- [x] `gcsmeeseva.vercel.app` (platform `gcs-web-prod`).

---

## OWNER-017 – Deploy `secure-submission-api`

- [x] **Activity complete**

- [x] Function ID `6b30fn01securesubapi`, runtime `node-22`, execute `any`.
- [x] Deployment **ready** (bundle: `npm run appwrite:bundle-functions`).
- [x] `VITE_APPWRITE_SUBMISSION_FUNCTION_ID=6b30fn01securesubapi` in `.env.local`.

---

## OWNER-018 – Deploy `secure-submission-cleanup`

- [x] **Activity complete**

- [x] Function ID `6b30fn02securecln`, deployment **ready**.
- [x] Schedule: **every 60 minutes** (`--interval 60`) — Free plan does not support cron `0 * * `* *.

---

## OWNER-019 – Function environment (both functions)

- [x] **Activity complete**

Set via `npm run appwrite:set-function-env` (requires `APPWRITE_API_KEY` in `.env.local`):

- [x] `APPWRITE_ENDPOINT`, `APPWRITE_PROJECT_ID`, `APPWRITE_API_KEY`
- [x] Bucket / DB / collection / team IDs
- [x] `RETENTION_DAYS`, `MAX_ENCRYPTED_SUBMISSION_SIZE_MB`, storage limit MB vars

---

## OWNER-020 – Function environment (`secure-submission-api` only)

- [x] **Activity complete**

- [x] `UPLOAD_AUTHORIZATION_SECRET` (generated at provision time; on function).
- [x] `HCAPTCHA_SECRET` on api function (set in Console/CLI).
- [x] `ADMIN_NOTIFICATION_TARGET_ID` → `6b30d73d4e42782004a5` (api + cleanup); mirrored in `.env.local` for CLI scripts.
- [x] `ADMIN_DASHBOARD_URL=https://gcsmeeseva.vercel.app/admin/login`
- [x] `NOTIFICATION_MONTHLY_BUDGET=800` on api function.

---

## OWNER-024 – Messaging: Gmail SMTP provider

- [x] **Activity complete** — **website** ([03-GOOGLE-GMAIL.md](./03-GOOGLE-GMAIL.md))

---

## OWNER-028 – Messaging: administrator target

- [x] **Activity complete**

- [x] Email target on `gcs-admin` → `ADMIN_NOTIFICATION_TARGET_ID=6b30d73d4e42782004a5` on both functions + `.env.local`.

---

## OWNER-030 – Test email from Console

- [ ] **Activity complete** — **website**

---

## After Appwrite

1. [02-HCAPTCHA.md](./02-HCAPTCHA.md)
2. Create admin user + team membership (**OWNER-012**)
3. [05-LOCAL-AND-TESTING.md](./05-LOCAL-AND-TESTING.md)
4. [04-VERCEL.md](./04-VERCEL.md)
5. Gmail + Messaging (**OWNER-024–030**)