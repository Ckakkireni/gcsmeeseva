# GCS MeeSeva – Owner To-Do List (index)

Owner work is split into **separate checklists by website**. Open them in order for first-time setup.

## Overall progress

| | Count |
|---|--:|
| Total activities (OWNER IDs) | 45 |
| Completed | 4 |
| Pending | 41 |
| Blocked | 0 |

**Last updated:** 2026-12-27

Update counts when you finish all checkboxes in a linked doc section.

---

## Shared reference (non-secret)

| Item | Value |
|------|--------|
| Appwrite region | **Singapore** |
| API endpoint | `https://sgp.cloud.appwrite.io/v1` |
| Project ID | `6b2fd0e30010f4cbc199` |
| Storage bucket ID | `6b30bed00018bb7e91ba` (`secure-submissions`) |
| Database ID | `6b30c5b7001876650bd1` |
| Collection ID | `6b30c5ee0008615b6805` (`submissions`) |
| Admin team ID | `6b30d1a0001gcsadmin01` |
| Submission function ID | `6b30fn01securesubapi` |
| Cleanup function ID | `6b30fn02securecln` (60 min interval) |
| hCaptcha site key | `466cf1bc-65ee-418e-86e2-b0f2c2ee7764` |
| Technical setup | [`docs/APPWRITE-SETUP.md`](APPWRITE-SETUP.md) |
| Email | [`docs/EMAIL-NOTIFICATION-SETUP.md`](EMAIL-NOTIFICATION-SETUP.md) |
| Env template | `.env.example` → `.env.local` |

**Validate locally:** `npm run appwrite:validate` → **Frontend: OK** when required `VITE_*` keys are set.

**Dev-only fingerprint** (POC — not for real IDs):  
`VITE_RECIPIENT_PUBLIC_KEY_FINGERPRINT=E7B7F9DCAD7DFB7BB0D7B1185FE5B9BEF4856B77`

---

## Recommended order

| Step | Checklist | Site |
|:----:|-----------|------|
| 1 | [**01-APPWRITE.md**](owner-todo/01-APPWRITE.md) | [cloud.appwrite.io](https://cloud.appwrite.io) |
| 2 | [**02-HCAPTCHA.md**](owner-todo/02-HCAPTCHA.md) | [hcaptcha.com](https://www.hcaptcha.com) |
| 3 | [**03-GOOGLE-GMAIL.md**](owner-todo/03-GOOGLE-GMAIL.md) | Google Account |
| 4 | *(finish Appwrite Messaging in 01 after step 3)* | Appwrite Console |
| 5 | [**05-LOCAL-AND-TESTING.md**](owner-todo/05-LOCAL-AND-TESTING.md) | Your PC + repo |
| 6 | [**04-VERCEL.md**](owner-todo/04-VERCEL.md) | [vercel.com](https://vercel.com) |
| 7 | [**06-ENCRYPTION.md**](owner-todo/06-ENCRYPTION.md) | Offline |
| 8 | [**07-LEGACY-PROVIDERS.md**](owner-todo/07-LEGACY-PROVIDERS.md) | Cloudflare / Brevo / etc. |

---

## Checklists by site

### 1. Appwrite Cloud (start here)

[`docs/owner-todo/01-APPWRITE.md`](owner-todo/01-APPWRITE.md)

Account, MFA, bucket, database, auth, team, platforms, **2 functions**, function env, **Messaging SMTP + target**.

Includes OWNER-001–005, 008–015, 017–020, 024, 028, 030.

---

### 2. hCaptcha

[`docs/owner-todo/02-HCAPTCHA.md`](owner-todo/02-HCAPTCHA.md)

OWNER-016 — site key (Vite/Vercel) + secret (Appwrite function only).

---

### 3. Google Gmail

[`docs/owner-todo/03-GOOGLE-GMAIL.md`](owner-todo/03-GOOGLE-GMAIL.md)

OWNER-021–023 — notification mailbox, 2SV, App Password → then Appwrite Messaging in **01**.

---

### 4. Vercel

[`docs/owner-todo/04-VERCEL.md`](owner-todo/04-VERCEL.md)

OWNER-043, 045, 046 — `VITE_*` env, redeploy, remove legacy vars.

---

### 5. Local machine & E2E testing

[`docs/owner-todo/05-LOCAL-AND-TESTING.md`](owner-todo/05-LOCAL-AND-TESTING.md)

OWNER-006, 007, 035, 049–058, 072 — `.env.local`, CLI, offline manager, synthetic E2E, production sign-off.

---

### 6. Encryption (offline)

[`docs/owner-todo/06-ENCRYPTION.md`](owner-todo/06-ENCRYPTION.md)

OWNER-034, 037–042 — production keys before real identity documents.

---

### 7. Legacy providers

[`docs/owner-todo/07-LEGACY-PROVIDERS.md`](owner-todo/07-LEGACY-PROVIDERS.md)

OWNER-061–066 — after live Appwrite path is verified.

---

## Completed log

| ID | Checklist | Activity | Date |
|----|-----------|----------|------|
| OWNER-001 | [01-APPWRITE](owner-todo/01-APPWRITE.md) | Cloud account | 2026-12-27 |
| OWNER-003 | [01-APPWRITE](owner-todo/01-APPWRITE.md) | Project `6b2fd0e30010f4cbc199` | 2026-12-27 |
| OWNER-004 | [01-APPWRITE](owner-todo/01-APPWRITE.md) | Region Singapore | 2026-12-27 |
| OWNER-006 | [05-LOCAL](owner-todo/05-LOCAL-AND-TESTING.md) | Endpoint + project in `.env.local` | 2026-12-27 |