# Phase 2 — Live feasibility runbook

Complete this once Brevo sender is verified and Cloudflare Turnstile widget exists for `gcsmeeseva.vercel.app`.

**Do not set `VITE_SECURE_SUBMISSION_ENABLED=true` on Vercel until this runbook passes.**

## 1. One-time CLI setup

```powershell
cd c:\ChandraKakkireni\gcsmeeseva
npm install

cd worker
npm install
npx wrangler login
```

## 2. Worker secrets (interactive — values are not echoed)

From `worker/` directory:

```powershell
npx wrangler secret put BREVO_API_KEY
npx wrangler secret put TURNSTILE_SECRET_KEY
```

Paste when prompted. Use your Brevo **GCS-MeeSeva-Secure-Submission-Test** key and Turnstile **secret** key from the Cloudflare dashboard.

## 3. Worker non-secret configuration

Edit `worker/wrangler.toml` `[vars]` (or use dashboard):

| Variable | Example |
| -------- | ------- |
| `BREVO_SENDER_EMAIL` | Verified sender in Brevo |
| `BREVO_RECIPIENT_EMAIL` | Admin inbox receiving submissions |
| `ALLOWED_ORIGINS` | `https://gcsmeeseva.vercel.app,http://localhost:5173` |
| `EXPECTED_TURNSTILE_HOSTNAME` | `gcsmeeseva.vercel.app` (optional; leave empty for local POC) |

For **local** `wrangler dev`, create `worker/.dev.vars` (gitignored). Minimum:

```ini
TURNSTILE_SECRET_KEY=<your Turnstile secret, or Cloudflare test secret below>
BREVO_API_KEY=<your Brevo API key>
BREVO_SENDER_EMAIL=<verified Brevo sender>
BREVO_RECIPIENT_EMAIL=gcsmeeseva@gmail.com
```

Or copy `worker/.dev.vars.example` and fill in values.

**Turnstile test keys (local only):**

- Site key: `1x00000000000000000000AA`
- Secret: `1x0000000000000000000000000000000AA`
- Token for scripts: `XXXX.DUMMY.TOKEN.XXXX`

## 4. Deploy Worker (free tier)

```powershell
cd c:\ChandraKakkireni\gcsmeeseva\worker
npx wrangler deploy
```

Note the URL: `https://gcs-secure-submit.<subdomain>.workers.dev`

Health check:

```powershell
curl https://gcs-secure-submit.<subdomain>.workers.dev/health
```

## 5. Frontend env template (Vercel — **flag stays false**)

Copy `.env.example` → `.env.local` for local tests only:

```env
VITE_SECURE_SUBMISSION_ENABLED=false
VITE_TURNSTILE_SITE_KEY=<your site key>
VITE_SUBMISSION_API_URL=https://gcs-secure-submit.<subdomain>.workers.dev
VITE_RECIPIENT_PUBLIC_KEY_FINGERPRINT=<40-char hex>
```

Production public key: place armored key at `public/gcs-recipient-public-key.asc` when moving beyond POC test keys.

## 6. Synthetic end-to-end (automated)

```powershell
cd c:\ChandraKakkireni\gcsmeeseva
npm run phase2:keys
npm run build:offline-poc

# Terminal A
cd worker
npm run dev

# Terminal B
cd c:\ChandraKakkireni\gcsmeeseva
$env:PHASE2_WORKER_URL="http://127.0.0.1:8787"
npm run phase2:live
```

For **deployed** Worker:

```powershell
$env:PHASE2_WORKER_URL="https://gcs-secure-submit.<subdomain>.workers.dev"
npm run phase2:live
```

## 7. Verify delivery and offline decrypt

1. Open admin inbox (`BREVO_RECIPIENT_EMAIL`). Confirm subject `GCS secure submission <ref>` and attachment `submission-<ref>.zip`.
2. Save attachment to `test/secure-poc/inbox/`.
3. Run `npm run phase2:verify-inbox`.
4. Open `dist-offline/gcs-secure-poc-decrypt.html` via `file://` with the same attachment and POC private key from `test/secure-poc/poc-keys.json` (local only).

## 8. Worker CPU / memory (free tier)

After a live POST:

- Cloudflare dashboard → Workers → `gcs-secure-submit` → Metrics → CPU time and requests.
- Response header `X-GCS-Worker-Duration-Ms` is wall time (includes Brevo API latency); CPU should stay low because encryption runs in the browser.

Record results in `docs/SECURE-DOCUMENT-IMPLEMENTATION-PLAN.md` §2.3 before marking Phase 2 **Verified**.

## 9. Production guardrails

- Keep `VITE_SECURE_SUBMISSION_ENABLED=false` until owner + legal sign-off.
- Do not use real Aadhaar/PAN/passport in tests.
- Do not commit `worker/.dev.vars`, `test/secure-poc/poc-keys.json`, or private keys.