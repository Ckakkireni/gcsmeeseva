# Owner to-do — Legacy providers (decommission)

**When:** Only after [Appwrite E2E](./05-LOCAL-AND-TESTING.md#owner-049--synthetic-end-to-end-test) succeeds and production uses the new path.

Old stack (remove): Cloudflare Worker, Turnstile, Brevo, FormSubmit, related Vercel env vars.

---

## OWNER-061 – Cloudflare Worker

**Site:** [dash.cloudflare.com](https://dash.cloudflare.com)

- [ ] **Activity complete**

Steps:

- [ ] Workers & Pages → locate worker (e.g. `gcs-secure-submit`).
- [ ] Delete worker or disable routes.
- [ ] Confirm no DNS/route still points traffic to the worker.

---

## OWNER-062 – Cloudflare Turnstile

**Site:** Cloudflare dashboard → Turnstile

- [ ] **Activity complete**

Steps:

- [ ] List Turnstile widgets used for old forms.
- [ ] Revoke / delete site keys.
- [ ] Confirm [Vercel](./04-VERCEL.md) OWNER-046 removed Turnstile env vars.

---

## OWNER-063 – Brevo

**Site:** [brevo.com](https://www.brevo.com) (formerly Sendinblue)

- [ ] **Activity complete**

Steps:

- [ ] SMTP & API → revoke API keys used for GCS submission notifications.
- [ ] Disable automation/workflows tied to old forms if any.

---

## OWNER-064 – FormSubmit / legacy endpoints

- [ ] **Activity complete**

Steps:

- [ ] Search marketing/site copy for FormSubmit URLs — remove or replace.
- [ ] Confirm SPA forms call Appwrite path only (`secureSubmissionService`).
- [ ] No plaintext document POST to third-party form handlers.

---

## OWNER-065 – Vercel secrets audit

- [ ] **Activity complete**

Steps:

- [ ] Vercel → Environment Variables → search: `BREVO`, `TURNSTILE`, `WORKER`, `FORM`, `SECURE_SUBMISSION_ENABLED`.
- [ ] Remove stragglers; redeploy.

---

## OWNER-066 – Documentation sign-off

- [ ] **Activity complete**

Steps:

- [ ] Record decommission date in internal runbook.
- [ ] Skim [`docs/ARCHITECTURE.md`](../ARCHITECTURE.md) — Appwrite-only, no Worker/Brevo/Turnstile.
- [ ] Optional: archive old worker folder in repo only after owner confirms Cloudflare deleted.

---

## Next

- [Production encryption](./06-ENCRYPTION.md) if not done  
- [OWNER-072](./05-LOCAL-AND-TESTING.md#owner-072--production-approval-real-documents) for live ID documents