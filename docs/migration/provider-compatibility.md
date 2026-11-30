# Provider capability matrix (v0.1.0) — centralized SoT

**Product version:** `0.1.0`  
**Role:** Single place for **verified** provider capabilities. Other docs should link here instead of restating custody claims.

**Honesty invariants:** SoftHSM ≠ physical HSM · `cloud-kms-mock` ≠ live cloud · KATs ≠ FIPS validation.

## Matrix

| Provider id | Backend class | ML-KEM | ML-DSA | RSA classical | Non-export handles | Hardware-backed | Release language |
|-------------|---------------|--------|--------|---------------|--------------------|-----------------|------------------|
| `noble-post-quantum` | JS (@noble/post-quantum) | verified (512/768/1024) | verified (44/65/87) | n/a (via openssl/node) | n/a | **no** | default PQC |
| `openssl` | Node/OpenSSL classical | unsupported here | unsupported here | verified | n/a | **no** | classical path |
| `hsm-sealed` | local sealed software HSM | via noble inside boundary | via noble | n/a | verified | **no** | local-first |
| `local-sealed-kms` | local sealed KMS API shape | via noble | n/a | n/a | verified | **no** | local-first |
| `softhsm2-pkcs11` | PKCS#11 SoftHSM2 | **unsupported** | **unsupported** | RSA-2048 sign/verify verified | verified (`CKA_EXTRACTABLE=false`) | **no** (software token) | CI/lab **fixture** |
| `cloud-kms-mock` | Account-less cloud KMS API shape | via noble path | n/a | n/a | describe has no secrets | **no** (`live: false`) | **scaffolding only** |
| `aws-kms` | AWS KMS Encrypt/Decrypt **wrap** of ML-KEM secret | keygen in-process (noble); wrap via KMS | n/a | n/a | describe has no secrets | cloud CMK/HSM ≠ our FIPS claim | **live adapter** when credentials/endpoint set; GATE `0.2.0-cloud` only after soak evidence |

## AWS KMS live vs mock (do not blur)

| Claim | Truth in v0.1.0 |
|-------|-----------------|
| `cloud-kms-mock` proves live AWS/GCP/Azure custody | **False** — `live: false`; account-less scaffold |
| `aws-kms` adapter exists | **True** — optional; needs `PQC_CLOUD_KMS_*` / LocalStack |
| Adapter-ready means GATE-promoted `0.2.0-cloud` | **False** — promotion requires `docs/evidence/cloud-kms-soak-latest.json` with `live: true` and `roundTripOk: true` |
| SoftHSM is a hardware HSM | **False** — software PKCS#11 fixture |
| Production go/no-go | `PQC_PRODUCTION=1` + `npm run custody:production-check` refuses mock + dev masters ([`production-custody.md`](../pilot/production-custody.md)) |

## Security assumptions

- SoftHSM demonstrates **real PKCS#11 integration**, not a mock object graph. It is still a **software** token. CI installs SoftHSM2 and runs `PQC_REQUIRE_SOFTHSM=1 npm run test:pkcs11`.
- PQC algorithms remain on noble/sealed providers until a PKCS#11 module or wired OpenSSL OQS path advertises PQ mechanisms.
- Optional OpenSSL PQ interop cell soft-skips without OQS.

## How to re-verify

```bash
npm run test:gate:pqc
npm run test:pkcs11
npm run cloud-kms:mock-evidence
# optional, partner/lab credentials only:
# npm run cloud-kms:soak-evidence
npm run pqc -- hsm probe
npm run pqc -- openssl probe
npm run custody:production-check
```

Machine status helper: `core/providers/custody-status.ts` (`scaffolded-mock` | `aws-configured` | `soak-recorded`).
