# AGENTS.md — GCS MeeSeva

## Project

React 19 + Vite 7 SPA for Ganapathi Communication & Services (GCS). Static deploy on Vercel.

**Backend:** Appwrite Cloud — encrypted submissions in private storage; Cloud Functions for upload authorization, finalization, admin actions, and retention cleanup. **No** Cloudflare Worker, Brevo, FormSubmit, or Turnstile.

## Documentation

- `docs/APPWRITE-IMPLEMENTATION-PLAN.md`
- `docs/APPWRITE-SETUP.md`
- `docs/EMAIL-NOTIFICATION-SETUP.md`
- `docs/OWNER-TODO-LIST.md`
- `docs/ARCHITECTURE.md`
- `docs/FREE-TIER-LIMITS.md`
- `docs/SECURITY.md`
- `docs/OFFLINE-MANAGER.md`

Do **not** commit private keys (`*.asc` private, `gcs-private-key.*`), Appwrite API keys, or hCaptcha secrets.

## Commands

```bash
npm run dev
npm run build
npm run test:e2e
npm run test:unit
npm run test:secure-poc
npm run build:offline-manager
npm run appwrite:validate
npm run appwrite:provision-schema
```

Appwrite functions live under `appwrite/functions/` (deploy via Appwrite CLI after owner setup).

## Rules for changes

1. Preserve existing UI unless the task is submission, admin, or security work.
2. Never send plaintext Aadhaar/PAN/passport to Appwrite — client-side OpenPGP only.
3. No feature flag for Appwrite; fail closed when configuration is missing.
4. Add or update **Vitest** and **Playwright** tests for submission and admin flows.
5. Do not deploy Appwrite production secrets or revoke live resources without owner approval.
6. Do not mark implementation phases **Verified** without executed tests logged in the plan.
7. Admin dashboard must never use private keys; decryption stays in the offline manager.

## Forms data

- Menu: `src/data/memberMenu.json`
- Fields: `src/data/memberForms.js`
- Submissions: `src/services/secureSubmissionService.js` → Appwrite