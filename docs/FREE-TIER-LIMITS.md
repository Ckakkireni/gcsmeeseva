# Free tier limits

## Appwrite Cloud (verified Dec 2026)

- 2 GB storage (org-level on Free)
- 50 MB max file size
- 5 GB bandwidth / month
- 2 functions / project
- Hourly cleanup supported via cron function

## Application targets

| Setting | Default |
|---------|---------|
| Max individual file | 20 MB |
| Max combined originals | 45 MB |
| Max encrypted `.pgp` | 50 MB |
| Max document count | 20 |
| Retention | 7 days |
| Storage soft / hard | 1500 / 1800 MB |

Configured via `VITE_*` and function env; enforced in `shared/validation/securityLimits.js` and Cloud Functions.

Legacy Brevo 20 MB email cap **no longer applies** (email submission removed).