# Gmail SMTP administrator notifications

Notifications use **Appwrite Messaging** (SMTP provider) — **not** a third Cloud Function.  
Email contains **metadata only** (reference, size, dates, dashboard URL). No attachments or customer PII.

## Prerequisites

- Appwrite project on Free plan with Messaging available (verify quota on [pricing](https://appwrite.io/pricing)).
- Dedicated Gmail account for GCS (not personal mixed-use).

## Steps

1. Create Gmail account (e.g. `gcs.meeseva.notify@gmail.com`).
2. Enable **2-Step Verification** on the Google account.
3. Create **App Password**: https://myaccount.google.com/apppasswords → Mail → Other (Appwrite).
4. Appwrite Console → **Messaging** → **Providers** → Add **SMTP**:
   - Host: `smtp.gmail.com`
   - Port: `587`, **STARTTLS** (or `465` TLS if verified)
   - Username: full Gmail address
   - Password: **App Password** (never the normal Gmail password)
   - Sender name: `GCS MeeSeva`
5. Create **Target** for administrator email → copy **Target ID**.
6. Set on **both** functions (`secure-submission-api`, `secure-submission-cleanup`):

```env
ADMIN_NOTIFICATION_TARGET_ID=<target-id>
ADMIN_DASHBOARD_URL=https://gcsmeeseva.vercel.app/admin/login
NOTIFICATION_MONTHLY_BUDGET=800
NOTIFICATION_MAX_ATTEMPTS=3
NOTIFICATION_RETRY_INTERVAL_MINUTES=60
BUSINESS_TIMEZONE=Asia/Kolkata
```

7. Console → Messaging → send **test** email to administrator.
8. Submit synthetic form → confirm automatic email after finalization.
9. If email fails, customer submission should still show **success**; check admin dashboard **Notification** column and retry.

## Troubleshooting

| Symptom | Action |
|---------|--------|
| `CONFIGURATION_REQUIRED` | Set `ADMIN_NOTIFICATION_TARGET_ID` |
| `QUOTA_SKIPPED` | Check Appwrite Messaging usage; waits until next month or budget change |
| `SMTP` error | Re-create App Password; verify TLS port |
| Duplicate emails | Should not occur — message ID `gcs-submission-<ref>` |

Do not store App Password in Git, Vercel, or frontend env vars.