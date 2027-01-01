# Local end-user Playwright (headed)

```bash
# .env.local must include:
# VITE_HCAPTCHA_BYPASS_LOCALHOST=true
npm run test:e2e:local-headed
```

- Opens **Chrome** (`headless: false`, slow motion).
- Uses **dummy** files under `e2e/fixtures/` (`aadhaar.pdf`, `pancard.pdf`, …).
- Covers public pages, Track PAN external link, NSDL negative/positive paths, per-service document audit, and group service walks.
- Does **not** deploy; requires local Vite + Appwrite env like normal dev.

Subset:

```bash
npm run test:e2e:local-headed -- --grep "NSDL"
npm run test:e2e:local-headed -- --grep "audit gst-registration"
```