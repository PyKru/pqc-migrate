# Enterprise test estate (v0.1.0)

Realistic, **reproducible** synthetic environment for PQC Migrate assessment demos.

## Contents

| Area | What |
|------|------|
| `ca/` | Two root CAs + intermediate (multiple PKI trust domains) |
| `certs/` | RSA-2048 / 3072 / 4096 and ECC P-256 / P-384 leaves; expired leaf |
| `bad/` | Malformed + truncated certificates |
| `tls/` | TLS 1.2-only, TLS 1.3, and mixed HAProxy |
| `ssh/` | Bastion + internal sshd configs |
| `apps/` + `libraries/` | Mixed cryptographic dependencies |
| `databases/` + `backups/` + `cloud/` | TDE, backup KEK, KMS aliases |
| `historical/` | RSA envelope-encrypted ciphertext archives (no private keys) |
| `hsm/` | SoftHSM PKCS#11 integration notes + expected capabilities |

**No private keys or SoftHSM token state are committed.**

## Regenerate

```bash
npm run estate:generate
```

## Assess

```bash
npm run estate:assess
# or
npm run pqc -- estate assess --path examples/enterprise-estate
```
