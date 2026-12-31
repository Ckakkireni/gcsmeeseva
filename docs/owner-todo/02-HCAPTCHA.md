# Owner to-do — hCaptcha

**Site:** [hcaptcha.com](https://www.hcaptcha.com)

**When:** After [Appwrite](./01-APPWRITE.md) functions exist (secret goes on `secure-submission-api`). Before live form submit tests.

**Keys go to two places:**

| Key | Where |
|-----|--------|
| **Site key** (public) | `.env.local` → `VITE_HCAPTCHA_SITE_KEY` and [Vercel](./04-VERCEL.md) |
| **Secret key** | Appwrite function env only → `HCAPTCHA_SECRET` ([OWNER-020](./01-APPWRITE.md#owner-020--function-environment-secure-submission-api-only)) |

Never put `HCAPTCHA_SECRET` in Vercel or frontend env.

---

## OWNER-016 – Register site and configure keys

- [ ] **Activity complete**

### Account & site

- [x] Create hCaptcha account or sign in.
- [x] Dashboard → **Sites** → **New site** (name e.g. `GCS MeeSeva`).
- [x] Note your **sitekey** and **secret** (rotate if ever exposed).

### Localhost without hCaptcha hostname

If hCaptcha will **not** list `localhost`:

1. In `.env.local` only: `VITE_HCAPTCHA_BYPASS_LOCALHOST=true`
2. On **`secure-submission-api`**: `HCAPTCHA_BYPASS_LOCALHOST=true` — run `npm run appwrite:set-function-env` after step 1 (redploy api function if `hcaptcha.js` changed: `npm run appwrite:bundle-functions` then deploy).
3. `npm run dev` skips the widget and shows a dev-only banner.
4. **Never** set these on Vercel or in production function env.

### Hostnames / domains (production)

- [x] Production domain without path (e.g. `gcsmeeseva.vercel.app`)
- [ ] `localhost` only if your hCaptcha plan allows it (optional when using bypass above)
- [x] Preview deployments if you test on `*.vercel.app` (add pattern per hCaptcha docs)

### Copy site key (frontend)

- [x] Paste into `.env.local`:

```env
VITE_HCAPTCHA_SITE_KEY=your-site-key-here
```

- [ ] Paste same value in [Vercel](./04-VERCEL.md) **Production** (and Preview if used).
- [ ] Redeploy Vercel after adding the variable.

### Copy secret (backend)

- [x] Appwrite Console → Functions → `secure-submission-api` → **Variables**.
- [x] Set `HCAPTCHA_SECRET=your-secret-key-here`.
- [x] Redeploy or restart function if Console requires it after env change.

### Verify

- [ ] `npm run dev` with full Appwrite + hCaptcha env.
- [ ] Open a member form → hCaptcha widget visible and interactive.
- [ ] Submit synthetic test → no captcha “missing-input-secret” errors in function logs.
- [ ] Run `npm run appwrite:validate` — `VITE_HCAPTCHA_SITE_KEY` no longer listed as missing.

---

## Troubleshooting

| Issue | Check |
|-------|--------|
| Widget does not load | Site key in `.env.local`; restart Vite; domain listed in hCaptcha site |
| Submit fails captcha verify | `HCAPTCHA_SECRET` on function only; secret matches same hCaptcha site |
| Works locally, fails on Vercel | Production hostname added in hCaptcha; `VITE_HCAPTCHA_SITE_KEY` on Vercel; redeploy |

---

## Next

- [Local env & validate](./05-LOCAL-AND-TESTING.md)  
- [Vercel env](./04-VERCEL.md)  
- [Appwrite function env](./01-APPWRITE.md) if not done