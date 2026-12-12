# PKCS#12 lab fixtures (secret-safe)

Synthetic **certificate-bag-only** PKCS#12 files for discovery-lab golden paths.

| File | Contents |
|------|----------|
| `lab-rsa2048-cert-only.p12` | Empty-password export of `../certs/rsa2048.crt` (`-nokeys`) |
| `lab-ecdsa-p256-cert-only.p12` | Empty-password export of `../certs/ecdsa-p256.crt` (`-nokeys`) |

## Honesty

- **No private keys** — built with `openssl pkcs12 -export -nokeys`.
- **No production secrets** — lab self-signed certs only.
- **Not Exit 5/6 Met evidence** — discovery hygiene for Exit 1 residual only.
- JWKS Phase 3 remains **STOPPED**; invent stream remains **CLOSED**.
