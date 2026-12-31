# Owner to-do — Local machine, CLI & testing

Work on your PC in the repo clone: `c:\ChandraKakkireni\gcsmeeseva` (path may vary).

**Depends on:** [Appwrite](./01-APPWRITE.md), [hCaptcha](./02-HCAPTCHA.md), and eventually [Vercel](./04-VERCEL.md) for production E2E.

---

## OWNER-006 – `.env.local` (frontend)

- [x] **Activity complete** *(partial — IDs still pending)*

Steps:

- [ ] Copy `.env.example` → `.env.local` if not already present.
- [x] `VITE_APPWRITE_ENDPOINT=https://sgp.cloud.appwrite.io/v1`
- [x] `VITE_APPWRITE_PROJECT_ID=6b2fd0e30010f4cbc199`
- [x] `VITE_APPWRITE_STORAGE_BUCKET_ID=6b30bed00018bb7e91ba`
- [x] `VITE_APPWRITE_DATABASE_ID=6b30c5b7001876650bd1`
- [x] `VITE_APPWRITE_SUBMISSIONS_COLLECTION_ID=6b30c5ee0008615b6805`
- [ ] `VITE_APPWRITE_SUBMISSION_FUNCTION_ID`
- [ ] `VITE_APPWRITE_ADMIN_TEAM_ID`
- [x] `VITE_HCAPTCHA_SITE_KEY=466cf1bc-65ee-418e-86e2-b0f2c2ee7764`
- [ ] `VITE_RECIPIENT_PUBLIC_KEY_FINGERPRINT` — dev POC:  
      `E7B7F9DCAD7DFB7BB0D7B1185FE5B9BEF4856B77`
- [ ] Upload limit vars if not using defaults from `.env.example`

Validate:

- [ ] Run `npm run appwrite:validate` → expect **Frontend: OK** when all required keys are set.
- [ ] Do **not** commit `.env.local`.

### Validate gap reference

| Missing variable | Fix |
|------------------|-----|
| Storage / DB / collection / function IDs | [Appwrite OWNER-009, 017](./01-APPWRITE.md) |
| `VITE_HCAPTCHA_SITE_KEY` | [hCaptcha](./02-HCAPTCHA.md) |
| Fingerprint | POC above or [encryption](./06-ENCRYPTION.md) |

Function secrets (`APPWRITE_API_KEY`, `HCAPTCHA_SECRET`, etc.) belong in Appwrite Console, not usually in `.env.local`.

---

## OWNER-007 – Appwrite CLI

- [ ] **Activity complete**

Steps:

- [ ] `npm install -g appwrite-cli`
- [ ] `appwrite login`
- [ ] Select endpoint `https://sgp.cloud.appwrite.io/v1`
- [ ] Select project `6b2fd0e30010f4cbc199`
- [ ] Deploy functions per [`docs/APPWRITE-SETUP.md`](../APPWRITE-SETUP.md) §5 and [01-APPWRITE.md](./01-APPWRITE.md)
- [ ] `npm run appwrite:validate`

---

## OWNER-035 – Offline manager build

- [ ] **Activity complete**

Steps:

- [ ] `npm run build:offline-manager`
- [ ] Open `dist-offline/gcs-secure-document-manager.html` in browser (file:// or local static server).
- [ ] Confirm UI loads; note build date in your runbook.
- [ ] Private keys stay outside Git — only use test keys from `test/secure-poc/` for synthetic decrypt.

---

## OWNER-049 – Synthetic end-to-end test

- [ ] **Activity complete**

Use **fake** documents only until [OWNER-072](#owner-072--production-approval-real-documents) and [production keys](./06-ENCRYPTION.md).

### Local run

- [ ] `npm run dev`
- [ ] Fill member form + attach small test files.
- [ ] Solve hCaptcha → submit → receive **reference ID**.

### Appwrite / admin

- [ ] **OWNER-050** — Administrator receives email (metadata only) after finalize.
- [ ] **OWNER-051** — `/admin/login` → `/admin/submissions` lists row.
- [ ] **OWNER-052** — Download encrypted `.pgp`.

### Offline decrypt

- [ ] **OWNER-053** — Decrypt with offline manager + POC private key (passphrase in secure internal doc only).

### Lifecycle

- [ ] **OWNER-054** — Mark verified or delete in admin UI.
- [ ] **OWNER-055** — Confirm Storage file gone; DB status updated in Appwrite Console.

### CI / production

- [ ] **OWNER-056** — `npm run test:unit` and `npm run build` pass.
- [ ] **OWNER-057** — Repeat submit flow on **Vercel production** URL.
- [ ] **OWNER-058** — Log date, reference ID, and tester name internally.

---

## OWNER-072 – Production approval (real documents)

- [ ] **Activity complete**

Steps:

- [ ] [06-ENCRYPTION.md](./06-ENCRYPTION.md) completed (not POC key).
- [ ] OWNER-049 through OWNER-058 passed on production.
- [ ] Written owner approval: real Aadhaar / PAN / passport allowed.

---

## Next

- Production keys: [06-ENCRYPTION.md](./06-ENCRYPTION.md)  
- Decommission old stack: [07-LEGACY-PROVIDERS.md](./07-LEGACY-PROVIDERS.md) after E2E green