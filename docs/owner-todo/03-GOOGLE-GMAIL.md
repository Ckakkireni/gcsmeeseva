# Owner to-do — Google (Gmail)

**Site:** [accounts.google.com](https://accounts.google.com)  
**App Passwords:** [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)

**Purpose:** Dedicated mailbox + App Password for **Appwrite Messaging SMTP** ([Appwrite OWNER-024](./01-APPWRITE.md#owner-024--messaging-gmail-smtp-provider)). Email content is **metadata only** (no attachments, no customer PII).

**Order:** Complete this **before** configuring SMTP in Appwrite Messaging.

---

## OWNER-021 – Notification Gmail account

- [ ] **Activity complete**

Steps:

- [x] Create a new Google account for GCS only (e.g. `gcs.meeseva.notify@gmail.com`).
- [x] Do **not** use your personal Gmail or a shared inbox customers might reply to.
- [x] Record the full email address for SMTP username in Appwrite.
- [x] Optional: set recovery email/phone to owner, not public.

---

## OWNER-022 – 2-Step Verification

- [ ] **Activity complete**

Steps:

- [x] Sign in to the notification Gmail → **Google Account** → **Security**.
- [x] Enable **2-Step Verification** (phone or authenticator).
- [x] Complete enrollment; verify you can sign in with 2SV.

App Passwords are only available when 2SV is on.

---

## OWNER-023 – App Password for Appwrite

- [ ] **Activity complete**

Steps:

- [x] Open [App Passwords](https://myaccount.google.com/apppasswords) (same Google account as OWNER-021).
- [x] Create password: app **Mail**, device name **Appwrite** (or similar).
- [x] Copy the 16-character password (spaces optional when pasting into Appwrite).
- [x] Paste **only** into Appwrite Messaging SMTP provider password field ([OWNER-024](./01-APPWRITE.md#owner-024--messaging-gmail-smtp-provider)).
- [x] **Do not** store in Vercel, `.env.local`, Git, or Cursor chat.
- [x] If leaked: revoke App Password in Google and create a new one; update Appwrite provider.

---

## Security notes

- SMTP uses Gmail **sending limits**; monitor volume on Free tier + Gmail quotas.
- Administrator **inbox** that receives alerts can be different from the SMTP **sender** address — configure the **Messaging target** ([OWNER-028](./01-APPWRITE.md#owner-028--messaging-administrator-target)) to the inbox you actually read.

---

## Next

1. [Appwrite Messaging SMTP + target](./01-APPWRITE.md#owner-024--messaging-gmail-smtp-provider)
2. Function `ADMIN_NOTIFICATION_TARGET_ID` ([OWNER-020](./01-APPWRITE.md#owner-020--function-environment-secure-submission-api-only))
3. [E2E test](./05-LOCAL-AND-TESTING.md) — submit form → check admin email

Full guide: [`docs/EMAIL-NOTIFICATION-SETUP.md`](../EMAIL-NOTIFICATION-SETUP.md)