# Architecture (Appwrite)

```mermaid
flowchart TD
  A[Customer browser] --> B[Validation + JSZip + OpenPGP]
  B --> C[Function prepare + hCaptcha]
  C --> D[Anonymous session storage upload]
  D --> E[Function finalize]
  E --> F[(Appwrite DB metadata)]
  E --> G[(Private bucket ciphertext)]
  H[Admin login] --> I[Dashboard list/download]
  I --> G
  J[Offline manager] --> K[Decrypt + verify hashes]
  L[Scheduled cleanup] --> G
  L --> F
```

- **Vercel:** static React SPA only.
- **Appwrite:** private storage, submission metadata, auth for admins, two Cloud Functions.
- **No** plaintext PII in Appwrite; **no** private keys in the frontend or Appwrite.
- **No** feature flag — missing Appwrite config → submissions fail closed.