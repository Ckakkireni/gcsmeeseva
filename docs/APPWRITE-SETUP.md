# Appwrite setup (GCS MeeSeva)

First-time setup for **Appwrite Cloud Free**. Replace placeholder IDs in Vercel and function env after creation.

## Configured resources (GCS project — IDs are not secrets)

| Resource | ID |
|----------|-----|
| Project | `6b2fd0e30010f4cbc199` |
| Endpoint (Singapore) | `https://sgp.cloud.appwrite.io/v1` |
| Bucket `secure-submissions` | `6b30bed00018bb7e91ba` |
| Database | `6b30c5b7001876650bd1` |
| Collection `submissions` | `6b30c5ee0008615b6805` |
| Team `gcs-administrators` | `6b30d1a0001gcsadmin01` |
| Function `secure-submission-api` | `6b30fn01securesubapi` |
| Function `secure-submission-cleanup` | `6b30fn02securecln` (schedule: **60 min interval** on Free; cron not available) |
| hCaptcha site key | `466cf1bc-65ee-418e-86e2-b0f2c2ee7764` (`VITE_HCAPTCHA_SITE_KEY`) |

Use the same bucket/database/collection IDs for `VITE_APPWRITE_*` (frontend) and `APPWRITE_*` (function environment).

## Free tier (verified Dec 2026)

| Resource | Free limit |
|----------|------------|
| Storage | 2 GB total (org shared) |
| Max file size | 50 MB |
| Bandwidth | 5 GB / month |
| Functions | **2 per project** |
| Buckets | 1 per project |
| Inactivity | Projects may pause after 1 week |

This repo uses exactly **2 functions** (`secure-submission-api`, `secure-submission-cleanup`).

## 1. Project and platform

1. Create account at [Appwrite Cloud](https://cloud.appwrite.io).
2. Create project `gcs-meeseva` (your region **Singapore** → API endpoint `https://sgp.cloud.appwrite.io/v1`).
3. Add **Web** platform: production hostname (e.g. `gcsmeeseva.vercel.app`) and `http://localhost:5173`.

## 2. Storage bucket `secure-submissions`

- File security: **enabled** (per-file permissions).
- Maximum file size: **50 MB**.
- **Permissions (critical):**
  - **Create / Read / Update / Delete for guests and users: DENY** at bucket level.
  - Only the **API key** used by Cloud Functions may create files.
  - Final ciphertext files: `read` for `team:gcs-administrators` only (set per file in function).
- Customers **never** call Storage SDK; uploads go through `upload-chunk` on `secure-submission-api`.
- Disable **anonymous authentication** in Auth settings unless a future scoped mechanism requires it (current gateway does not).

## 3. Database + collection `submissions`

Create attributes (all optional unless noted):

| Key | Type |
|-----|------|
| submissionId | string, required |
| storageFileId | string, required |
| createdAt | datetime |
| expiresAt | datetime |
| uploadExpiresAt | datetime |
| encryptedFileSize | integer |
| ciphertextHash | string |
| schemaVersion | integer |
| keyFingerprint | string |
| status | enum: UPLOAD_PENDING, UPLOADING, AVAILABLE, DOWNLOADED, VERIFIED, DELETE_PENDING, FAILED |
| downloadedAt | datetime |
| verifiedAt | datetime |
| expectedEncryptedSize | integer |
| uploadedBytes | integer |
| partFileIds | string (JSON array of chunk file IDs) |
| notificationStatus | enum: PENDING, PROCESSING, SUBMITTED, SENT, FAILED, RETRY_PENDING, QUOTA_SKIPPED, CONFIGURATION_REQUIRED |
| notificationMessageId | string |
| notificationAttempts | integer |
| notificationLastAttemptAt | datetime |
| notificationNextRetryAt | datetime |
| notificationSentAt | datetime |
| notificationErrorCode | string |

**Collection permissions:** Read/update/delete for team `gcs-administrators` only. Create: **none** (function uses API key).

**CLI:** After `appwrite login` (Singapore endpoint) and `appwrite init project --project-id 6b2fd0e30010f4cbc199`, run:

```bash
npm run appwrite:provision-schema
```

This creates any missing columns on collection `6b30c5ee0008615b6805` via Appwrite CLI (idempotent).

## 4. Authentication and team

1. Disable public sign-up (Console → Auth).
2. Manually create administrator user(s).
3. Enable **MFA** on admin accounts (Appwrite Auth).
4. Create team `gcs-administrators` and add admin users.

## 5. Cloud Functions

Deploy from `appwrite/functions/` using [Appwrite CLI](https://appwrite.io/docs/tooling/command-line/installation):

| Function | Schedule | Execute access |
|----------|----------|----------------|
| `secure-submission-api` | — | `Any` for prepare/finalize; authenticated users for admin-* actions |
| `secure-submission-cleanup` | Cron `0 * * * *` (hourly) | API key only |

**Function environment (both):**

```env
APPWRITE_ENDPOINT=
APPWRITE_PROJECT_ID=
APPWRITE_API_KEY=
APPWRITE_STORAGE_BUCKET_ID=6b30bed00018bb7e91ba
APPWRITE_DATABASE_ID=6b30c5b7001876650bd1
APPWRITE_SUBMISSIONS_COLLECTION_ID=6b30c5ee0008615b6805
APPWRITE_ADMIN_TEAM_ID=
APPWRITE_SERVICE_SETTINGS_COLLECTION_ID=
RETENTION_DAYS=7
MAX_ENCRYPTED_SUBMISSION_SIZE_MB=50
STORAGE_SOFT_LIMIT_MB=1500
STORAGE_HARD_LIMIT_MB=1800
```

**`secure-submission-api` only:**

```env
HCAPTCHA_SECRET=
UPLOAD_AUTHORIZATION_SECRET=
ADMIN_NOTIFICATION_TARGET_ID=
ADMIN_DASHBOARD_URL=https://gcsmeeseva.vercel.app/admin/login
NOTIFICATION_MONTHLY_BUDGET=800
```

See `docs/EMAIL-NOTIFICATION-SETUP.md` for Gmail SMTP (Messaging provider — not function env).

Create API key with scopes: `databases.read/write`, **`documents.read/write`**, **`rows.read/write`**, **`tables.read/write`** (TablesDB + legacy Databases SDK), `buckets.read/write`, `files.read/write`, `users.read`, `teams.read`, `functions.read`, Messaging (`messages.*`, `providers.*`, `targets.*`, etc.) as needed.

## 6. hCaptcha

1. Register site at [hCaptcha](https://www.hcaptcha.com/).
2. Public site key → `VITE_HCAPTCHA_SITE_KEY` (Vercel).
3. Secret → `HCAPTCHA_SECRET` (function env only).

## 7. Vercel environment

Copy `.env.example` → `.env.local` for development. Set all `VITE_APPWRITE_*`, `VITE_HCAPTCHA_SITE_KEY`, fingerprint, and deploy `public/gcs-recipient-public-key.asc`.

**Remove obsolete vars:** Brevo, Turnstile, Worker URL, `VITE_SECURE_SUBMISSION_ENABLED`, FormSubmit-related.

## 8. Revoke legacy services (manual)

- Cloudflare: delete Worker `gcs-secure-submit`, revoke Turnstile keys.
- Brevo: revoke API keys used for submission email.
- Vercel: delete obsolete environment variables.

## 9. Smoke test

1. `npm run dev` with full `.env.local`.
2. Submit synthetic form → receive reference ID.
3. Admin login → `/admin/submissions` → download `.pgp`.
4. Offline: `npm run build:offline-manager` → decrypt with private key.
5. Mark verified → delete → confirm gone from Appwrite Console.