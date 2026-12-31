# Appwrite implementation plan

| Phase | Scope | Status |
|-------|--------|--------|
| 1 | Repository analysis | **VERIFIED** (code) |
| 2 | Free-tier feasibility | **IMPLEMENTED** — see `FREE-TIER-LIMITS.md` |
| 3 | Legacy removal | **VERIFIED** (unit security scan) |
| 4 | Backend + storage | **IMPLEMENTED** — chunk gateway; **live deploy: owner** |
| 5 | Customer submission | **IMPLEMENTED** — **live E2E: pending** |
| 6 | Admin dashboard | **IMPLEMENTED** — MFA policy: **owner** |
| 7 | Offline manager | **Retained** — enhancement backlog |
| 8 | Retention + notifications | **IMPLEMENTED** — **Gmail live: pending** |
| 9 | Testing | **Unit: 16 passed**; Playwright/live: **pending** |
| 10 | Deployment | **Docs + OWNER-TODO**; acceptance: **pending** |

## Security correction (Phase 4/5)

**Issue:** Direct client `storage.createFile` with anonymous sessions could bypass prepare/hCaptcha if the bucket allowed user create.

**Fix:** **Option B — server-side chunk gateway.**  
`prepare` → HMAC `uploadToken` → `upload-chunk` (function writes parts with API key) → `finalize` (concat, verify hash, final file, notification).  
No anonymous storage permissions required.

## Notifications (Phase 8)

- Triggered in `finalize` via `shared/appwrite/serverNotificationService.js` (Appwrite Messaging + fixed target).
- Retries in `secure-submission-cleanup` hourly.
- Failure does **not** fail customer submission.

## Tests (local)

```
npm run test:unit  → 16 passed
npm run build      → OK
```

## Owner actions

See **`docs/OWNER-TODO-LIST.md`** and **`docs/EMAIL-NOTIFICATION-SETUP.md`**.