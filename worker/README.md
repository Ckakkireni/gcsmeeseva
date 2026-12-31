# GCS secure submit — Cloudflare Worker

`POST /` or `POST /api/submit` — Turnstile verification, trusted Brevo transactional email with Base64 `.zip` attachment (outer wrapper only).

`GET /health` — configuration probe (no secrets).

## Local development

```powershell
cd worker
copy .dev.vars.example .dev.vars
# Edit .dev.vars with Brevo + Turnstile values (never commit)
npm install
npm run dev
```

Default: `http://127.0.0.1:8787`

## Deploy

```powershell
npx wrangler login
npx wrangler secret put BREVO_API_KEY
npx wrangler secret put TURNSTILE_SECRET_KEY
npx wrangler deploy
```

Set `[vars]` sender/recipient emails in `wrangler.toml` or Cloudflare dashboard.

Full Phase 2 steps: [../docs/PHASE2-RUNBOOK.md](../docs/PHASE2-RUNBOOK.md)