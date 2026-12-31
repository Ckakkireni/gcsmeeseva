# GCS MeeSeva — security program

## Secure document submission

- Confidential flows encrypt in the **customer browser** (OpenPGP.js + JSZip) before POST to the Cloudflare Worker.
- The Worker verifies Turnstile, validates payload shape and size, and forwards a **trusted** Brevo transactional email with a `.zip` outer wrapper only.
- **No** plaintext Aadhaar/PAN/passport attachments on FormSubmit when `VITE_SECURE_SUBMISSION_ENABLED=false` (fail-closed).
- When the flag is `true`, all confidential forms use the same pipeline (member, public, PAAM, registration).

## Secrets

| Secret | Location |
| ------ | -------- |
| Brevo API key | Worker `wrangler secret` / `worker/.dev.vars` |
| Turnstile secret | Worker secret only |
| Turnstile site key | Vite env (public) |
| Admin private key | **Offline only** — never in repo or frontend |
| Admin public key | `public/gcs-recipient-public-key.asc` or `VITE_RECIPIENT_PUBLIC_KEY_ARMORED` |

## Operations

- Rotate Brevo and Turnstile keys on compromise.
- Review Cloudflare Worker metrics after high-volume days.
- Distribute offline manager via checksum file `dist-offline/SHA256SUMS.txt`.

See also [THREAT-MODEL.md](./THREAT-MODEL.md), [PHASE2-RUNBOOK.md](./PHASE2-RUNBOOK.md).