# GCS MeeSeva — threat model (secure documents)

## Assets

- Customer identity documents (Aadhaar, PAN, passport, registration packs)
- Form PII (names, mobile, email, addresses)
- Admin OpenPGP private key and passphrase (offline)

## Trust boundaries

1. **Browser** — untrusted input; encryption occurs here before egress.
2. **Cloudflare Worker** — semi-trusted; holds API secrets; must not decrypt or log ciphertext bodies.
3. **Brevo** — email processor; stores encrypted attachment in admin mailbox.
4. **Admin workstation** — trusted for decryption via offline HTML utility on `file://`.

## Primary threats

| Threat | Mitigation |
| ------ | ----------- |
| Plaintext FormSubmit leakage | Fail-closed + `assertLegacyEmailAllowed` |
| Forged Brevo recipient from client | Worker builds Brevo JSON server-side |
| Oversized / zip-bomb archives | `SECURITY_LIMITS` + bounded extract |
| Bot abuse | Turnstile + IP rate limit (`RATE_LIMIT_PER_IP_HOUR`) |
| Wrong encryption recipient | `VITE_RECIPIENT_PUBLIC_KEY_FINGERPRINT` check |
| XSS exfiltration of private key | Private key never in SPA; offline tool only |

## Residual risks

- Compromised admin mailbox exposes **ciphertext** (not plaintext without private key).
- Legal/DPDP/UIDAI compliance for live collection — **owner approval required** before production ID documents.