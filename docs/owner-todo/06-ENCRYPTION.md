# Owner to-do — OpenPGP & encryption (offline)

**No website** — keys are generated and stored **offline**. The site only hosts the **public** key file and fingerprint env var.

POC key in `public/gcs-recipient-public-key.asc` is for **development / synthetic tests only**.

---

## OWNER-034 – Production key policy

- [ ] **Activity complete**

Steps:

- [ ] Decide go-live date for production keys vs POC.
- [ ] Assign who may hold the **private** key (offline manager only).
- [ ] Plan air-gapped or disconnected session for generation.

---

## OWNER-037 – Generate production keypair

- [ ] **Activity complete**

Steps:

- [ ] Disconnect from network (or use dedicated offline machine).
- [ ] `npm run build:offline-manager` on a trusted machine.
- [ ] Open offline manager → generate new OpenPGP keypair for GCS recipient.
- [ ] Use strong passphrase; record passphrase handling in physical runbook (not in Git).

---

## OWNER-038 – Backup private key

- [ ] **Activity complete**

Steps:

- [ ] Export private key material to encrypted backup (USB, vault).
- [ ] Test restore once on offline machine.
- [ ] **Never** commit private key, `.asc` secret key, or `poc-keys.json` to Git.

---

## OWNER-039 – Deploy public key to website

- [ ] **Activity complete**

Steps:

- [ ] Replace `public/gcs-recipient-public-key.asc` with production **public** armored key only.
- [ ] Commit public key file (safe); push / redeploy [Vercel](./04-VERCEL.md).
- [ ] Verify URL `https://<your-site>/gcs-recipient-public-key.asc` serves new key.

---

## OWNER-040 – Fingerprint in environment

- [ ] **Activity complete**

Steps:

- [ ] Compute 40-character hex fingerprint of production public key (offline manager or `gpg`).
- [ ] Set `VITE_RECIPIENT_PUBLIC_KEY_FINGERPRINT` in `.env.local` and Vercel.
- [ ] `npm run appwrite:validate`
- [ ] Redeploy frontend.

---

## OWNER-041 – Submission metadata

- [ ] **Activity complete**

Steps:

- [ ] Submit one synthetic form after deploy.
- [ ] In Appwrite Database, confirm document `keyFingerprint` matches `VITE_RECIPIENT_PUBLIC_KEY_FINGERPRINT`.

---

## OWNER-042 – Decrypt verification

- [ ] **Activity complete**

Steps:

- [ ] Download ciphertext from admin UI.
- [ ] Decrypt with offline manager + **production** private key.
- [ ] Confirm plaintext ZIP structure before [OWNER-072](./05-LOCAL-AND-TESTING.md#owner-072--production-approval-real-documents).

---

## Dev shortcut (not production)

For local testing with repo POC key only:

```env
VITE_RECIPIENT_PUBLIC_KEY_FINGERPRINT=E7B7F9DCAD7DFB7BB0D7B1185FE5B9BEF4856B77
```

Private key material: gitignored `test/secure-poc/` — never use for real ID documents.