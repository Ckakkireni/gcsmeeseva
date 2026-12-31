# GCS MeeSeva – Secure Document Submission & Offline Document Manager

**Last updated:** 2026-12-26  
**Owner:** GCS / repository maintainers  
**Live site today:** Vercel (`gcsmeeseva.vercel.app`) — **do not migrate to Cloudflare Pages until owner approves.**

## Progress summary

| Phase | Name | Status | Notes |
| ----- | ---- | ------ | ----- |
| 1 | Repository analysis | **Implemented** | See §Phase 1 below |
| 2 | Technical feasibility | **Testing In Progress** | Run [PHASE2-RUNBOOK.md](./PHASE2-RUNBOOK.md) for live verify |
| 3 | Shared security library | **Implemented** | `shared/` + Vitest + armored `.txt` alt |
| 4 | Offline Document Manager | **Implemented** | `npm run build:offline-manager` → `dist-offline/` |
| 5 | Customer website integration | **Implemented** | All confidential forms + PAAM + registration (flag-gated) |
| 6 | Cloudflare Worker | **Implemented** | Turnstile, Brevo, rate limit, `/health` |
| 7 | Brevo integration | **Implemented** | Worker `brevo.js` — live send pending owner credentials |
| 8 | Security hardening | **Implemented** | CSP headers, `SECURITY.md`, `THREAT-MODEL.md`, legacy guards |
| 9 | Testing & verification | **In Progress** | Vitest + Playwright secure spec; CI workflow added |
| 10 | Deployment & documentation | **In Progress** | Runbook + `.env.example`; Worker deploy = owner action |

---

## Phase 1 – Existing repository analysis

**Status:** Implemented  
**Objective:** Understand GCS MeeSeva before adding encryption.

### 1.1 Current stack

| Area | Finding |
| ---- | ------- |
| Framework | React 19 + Vite 7 SPA |
| Routing | `react-router-dom` v7 |
| Styling | Global CSS (`src/index.css`), card/button patterns |
| State | Local React state; **no** Redux/global store |
| Backend | **None** |
| Database | **None** |
| Auth | **None** (dashboard is open; old login redirects) |
| Email | **FormSubmit.co** — browser iframe POST, multipart attachments |
| Deploy | **Vercel** (`vercel.json` SPA rewrites); IIS `web.config` in `public/` |
| CI | **No** GitHub Actions workflows |
| Unit tests | **None** (Vitest not installed) |
| E2E | Playwright (`e2e/`, `playwright.config.js`, prod/live configs) |
| AGENTS.md | **Missing** |

### 1.2 Confidential data flow today (plaintext risk)

```
Customer browser
  → fill fields (plaintext in memory)
  → optional file uploads (plaintext File objects)
  → sendFormEmail.js → hidden form POST → https://formsubmit.co/gcsmeeseva@gmail.com
  → email table body includes all field names/values
  → attachments: original filenames exposed in hidden field "(filenames)"
```

**High-risk paths:**

- `src/services/sendFormEmail.js` — all forms
- `src/hooks/useFormEmailSubmit.js` — dashboard + public service forms
- `src/components/paam/PaamPanWizard.jsx` — PDF preview + attachments via same email path
- `src/pages/ContactPage.jsx` — PII in body (no docs)

### 1.3 Form & document inventory

**Configuration-driven dashboard forms:** `src/data/memberMenu.json` + `src/data/memberForms.js` + `src/data/serviceScreens.js`.

**Forms with document uploads (non-exhaustive — any `documents: [...]` in `memberForms`):**

- PAN: `uti-pan-apply`, `nsdl-ekyc-pan`, PAAM new/correction wizards
- Registration: firm, GST, labour, trade, food, Udyam, passport, marriage schemes, NRI PAN, etc.
- Tax returns / misc consult forms with `pan_card`, `aadhar_card`, etc.
- `aadhaar-pvc`, PAAM proof uploads, registration requirement doc keys (many labels in `registrationDocumentLabels.js`)

**Public service forms:** `src/data/servicesCatalog.js` → `SERVICE_FORMS` (6 slugs; several with documents).

**Wizards (custom submit):** `PaamNewPanWizard`, `PaamCorrectionPanWizard` via `PaamPanWizard.jsx`.

**E2E coverage:** `e2e/member-forms.spec.js`, `public-forms.spec.js`, `paam-applications.spec.js` — mocks FormSubmit in default runs; live mode sends real email.

### 1.4 Reusable components (secure integration targets)

| Component / module | Reuse for secure flow |
| ------------------ | --------------------- |
| `DocumentUploadField.jsx` | Keep UI; add encrypted pipeline before submit |
| `FormField.jsx` | Keep |
| `useFormEmailSubmit.js` | Replace or branch for secure vs legacy |
| `MemberServiceForm.jsx` | Central portal form shell |
| `ServiceScreenLayout.jsx` | Aside for privacy + fee |
| `sendFormEmail.js` | **Deprecate** for confidential flows |
| `attachments.js` | Extend with signatures, limits aligned to `shared/validation` |
| `payment.json` / fees | Unchanged |
| Playwright helpers | Extend for secure submission mocks |

### 1.5 Security & privacy gaps

| Gap | Severity |
| --- | -------- |
| Plaintext PII + documents to FormSubmit third party | Critical |
| Original filenames in email | High |
| No bot protection on submit | High |
| No encryption at rest in transit to third party | Critical |
| No CSP / security headers on Vercel config | Medium |
| No secret scanning in CI | Medium |
| README references real doc paths for E2E | Medium (operational) |
| FormSubmit activation / shared quota | Operational |

### 1.6 Impact assessment

- **Preserve** existing UI/routes; introduce parallel **secure submission** path per form or phased by service category.
- **Do not** remove FormSubmit until Brevo + Worker path is verified and owner approves cutover.
- **Vercel** can remain frontend host; Worker URL is cross-origin (`VITE_SUBMISSION_API_URL`).
- **Vitest** should be added for `shared/` and Worker tests per plan.

### Phase 1 acceptance

- [x] Architecture understood
- [x] Confidential flows identified
- [x] Reuse inventory documented
- [ ] Owner sign-off on migration from FormSubmit (pending Phase 2/7)

---

## Phase 2 – Technical feasibility & provider validation

**Status:** Testing In Progress  

### 2.1 Verified limits (sources linked in `FREE-TIER-LIMITS.md`)

| Provider | Limit | Implication for GCS |
| -------- | ----- | ------------------- |
| Brevo | 20 MB total email; attachments via API | OK for ~6 MB encrypted package + base64 overhead **if** extension allowed |
| Brevo | Allowed extensions list | **`.pgp` / `.asc` NOT listed** — see decision gate |
| Brevo | Base64 attachment in API | Worker must base64-encode binary; ~33% overhead |
| CF Worker Free | 10 ms CPU / invocation | **Tight** — avoid large base64 encode in Worker; prefer client sends base64 or streaming strategy measured in POC |
| CF Worker Free | 100k requests/day | OK for small business |
| CF Pages Free | Static hosting | Optional future; Vercel unchanged until approved |
| Turnstile | Free widget | OK with CSP planning |

### 2.2 Decision gate — Brevo attachment format (owner approved 2026-12-22)

**Finding:** Brevo transactional API lists `.zip` and `.txt`; **not** `.pgp` / `.asc`.

**Primary production format (approved):**

- Outer **genuine ZIP** (`submission-{referenceId}.zip`, **STORE** mode).
- Exactly **one** inner file: `submission-{referenceId}.pgp` (binary OpenPGP ciphertext of the internal package ZIP).
- **No** plaintext documents, filenames, or form JSON in the outer ZIP.

**Alternative (POC if ZIP delivery fails):** ASCII-armored ciphertext as a genuine `.txt` file.

**Rejected:** Renaming `.pgp` to fake extensions.

**Status:** Architecture approved — **live inbox delivery still required** to mark Phase 2 verified.

### 2.3 POC checklist (Phase 2 — not yet executed in CI)

| # | Step | Status |
| - | ---- | ------ |
| 1 | Generate OpenPGP key pair (OpenPGP.js) | **Done** (Vitest + `npm run test:secure-poc`) |
| 2 | Encrypt synthetic internal ZIP → PGP → outer ZIP → Base64 | **Done** (local) |
| 3 | Send via Brevo API with `.zip` attachment | **Ready** — `npm run phase2:live` + [PHASE2-RUNBOOK.md](./PHASE2-RUNBOOK.md) |
| 4 | Receive in administrator inbox | **Pending** (owner runs live gate) |
| 5 | Decrypt via offline HTML + `phase2:verify-inbox` | **POC built** — `npm run build:offline-poc` |
| 6 | Measure Worker CPU with 5 MB payload | **Pending** (dashboard metrics after live POST) |

### 2.4 OpenPGP.js + offline `file://`

**Status:** Not Verified — must be validated in Phase 2 POC (known constraints: ES modules in single-file build, CSP `file://`).

### Phase 2 acceptance

- [ ] POC end-to-end with synthetic data
- [ ] Attachment format approved by owner
- [ ] Worker CPU/memory within free tier for max payload
- [ ] `FREE-TIER-LIMITS.md` signed off

---

## Phase 3 – Shared security library

**Status:** In Progress

### Implemented paths

```
shared/
  crypto/encryptionService.js, keyGenerationService.js
  packaging/submissionPackage.js, outerZip.js, secureInternalExtract.js
  validation/securityLimits.js
  securePipeline.js, decryptPipeline.js
  utils/base64.js
```

**Tests:** `tests/unit/securePipeline.test.js`, `npm run test:secure-poc`

### Tasks (summary)

See master plan sections 5.1–5.4. Unit tests via **Vitest** (to be added to `package.json`).

---

## Phase 4 – GCS Secure Document Manager

**Status:** Implemented (POC+)

**Output:** `dist-offline/gcs-secure-document-manager.html` + `SHA256SUMS.txt`

**Build:** `npm run build:offline-manager`

---

## Phase 5 – Customer website integration

**Status:** In Progress (fail-closed remediation shipped; secure pilot behind flag)

### 5.0 Security remediation (2026-12-22)

- `src/data/confidentialSubmissions.js` — confidential detection (documents, PAAM, PII fields/slugs).
- `useFormEmailSubmit.js` — **no FormSubmit fallback** when `VITE_SECURE_SUBMISSION_ENABLED=false`.
- Notices + disabled submit on member/public forms, PAAM wizards, member registration (`RegisterPage`).
- Pilot: `nsdl-ekyc-pan` uses `secureSubmissionService` + Turnstile when flag **true** and keys configured.

### Integration approach

1. Add `src/services/secureSubmissionService.ts` (encrypt → POST Worker).
2. Public key: `src/assets/keys/gcs-public-key.asc` + fingerprint env validation.
3. Feature flag / per-form rollout: start with one pilot form (e.g. `nsdl-ekyc-pan`).
4. Keep FormSubmit behind flag until cutover.

### Env (frontend)

See `.env.example`.

---

## Phase 6 – Cloudflare Worker

**Status:** Not Started  

**Structure:** `worker/` + `wrangler.toml`  
**Endpoint:** `POST /api/submit` — no decrypt, no storage.

---

## Phase 7 – Brevo integration

**Status:** Not Started — depends on Phase 2 attachment format approval.

---

## Phase 8 – Security hardening

**Status:** Not Started  

Deliverables: `THREAT-MODEL.md`, `SECURITY.md`, CSP for site + offline HTML.

---

## Phase 9 – Testing

**Status:** Not Started  

| Layer | Tool |
| ----- | ---- |
| Unit | Vitest (new) |
| E2E site | Existing Playwright + new PW-FE-* cases |
| E2E offline | Playwright `file://` tests |
| Security | Secret scan, leakage tests (synthetic markers) |

---

## Phase 10 – Deployment

**Status:** Not Started  

- **Frontend:** Continue Vercel until Cloudflare Pages validated + owner approves.
- **Worker:** `wrangler deploy` + secrets.
- **Offline utility:** Release artifact + checksum — **not** hosted publicly.

---

## Files to create (tracker)

| Path | Phase | Status |
| ---- | ----- | ------ |
| `docs/SECURE-DOCUMENT-IMPLEMENTATION-PLAN.md` | 1 | Implemented |
| `docs/FREE-TIER-LIMITS.md` | 2 | Implemented (draft) |
| `docs/ARCHITECTURE.md` | 1/10 | Implemented (draft) |
| `docs/THREAT-MODEL.md` | 8 | Not Started |
| `shared/**` | 3 | Not Started |
| `offline-manager/**` | 4 | Not Started |
| `worker/**` | 6 | Not Started |
| `.env.example` | 10 | Implemented |
| `AGENTS.md` | 14 | Implemented |

## Files to modify (expected)

| Path | Change |
| ---- | ------ |
| `package.json` | Vitest, OpenPGP.js, JSZip, build:offline-manager scripts |
| `src/services/sendFormEmail.js` | Legacy path; confidential forms bypass |
| `src/hooks/useFormEmailSubmit.js` | Secure branch |
| `MemberServiceForm.jsx`, `PaamPanWizard.jsx` | Secure submit + privacy UI |
| `vercel.json` | Security headers (Phase 8) |
| `.gitignore` | Keys, offline secrets, `.env` |
| `README.md` | Dual submission modes, ops links |
| `e2e/*` | Secure flow tests |

---

## Known blockers

| ID | Blocker | Owner action |
| -- | ------- | ------------ |
| B1 | Brevo may reject `.pgp` filename — use `.txt` armored or `.zip` wrapper | Approve format after POC |
| B2 | CF Worker Free 10 ms CPU — base64 in Worker may fail | POC measure; may need client-side base64 or paid tier approval |
| B3 | Legal/DPDP/UIDAI compliance for real Aadhaar | Owner legal approval before production |
| B4 | No Vitest/CI today | Add toolchain in Phase 3/9 |

---

## Test execution log

| Date | Suite | Result |
| ---- | ----- | ------ |
| 2026-12-26 | `npm run test:unit` | Pass (see CI) |
| 2026-12-26 | `npm run test:secure-poc` | Local crypto/size metrics |
| — | `npm run phase2:live` + inbox | Pending owner Brevo + deploy |