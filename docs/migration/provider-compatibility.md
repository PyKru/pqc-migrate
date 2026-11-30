# Provider compatibility matrix (v0.1.0)

Product version: **0.1.0**. This matrix records **verified** capabilities — not marketing claims.

| Provider id | Backend class | ML-KEM | ML-DSA | RSA classical | Non-export handles | Hardware-backed | Status |
|-------------|---------------|--------|--------|---------------|--------------------|-----------------|--------|
| `noble-post-quantum` | JS (@noble/post-quantum) | verified (512/768/1024) | verified (44/65/87) | n/a (via openssl/node) | n/a | no | default PQC |
| `openssl` | Node/OpenSSL classical | unsupported here | unsupported here | verified | n/a | no | classical path |
| `hsm-sealed` | local sealed software HSM | via noble inside boundary | via noble | n/a | verified | **no** | local-first |
| `local-sealed-kms` | local sealed KMS API shape | via noble | n/a | n/a | verified | **no** | local-first |
| `softhsm2-pkcs11` | PKCS#11 SoftHSM2 | **unsupported** | **unsupported** | RSA-2048 sign/verify verified | verified (CKA_EXTRACTABLE=false) | **no** (software token) | real PKCS#11 (CI fixture) |
| `cloud-kms-mock` | Account-less cloud KMS API shape | via noble path | n/a | n/a | describe has no secrets | **no** (`live: false`) | scaffolding |
| `aws-kms` | AWS KMS Encrypt/Decrypt wrap of ML-KEM secret | via noble + KMS wrap | n/a | n/a | describe has no secrets | **no** (cloud HSM/CMK; not our FIPS claim) | live adapter; LocalStack/AWS soak |

## Security assumptions

- SoftHSM demonstrates **real PKCS#11 integration**, not a mock object graph. It is still a **software** token. CI installs SoftHSM2 and runs `PQC_REQUIRE_SOFTHSM=1 npm run test:pkcs11`.
- Do not equate SoftHSM with FIPS-validated or tamper-resistant hardware.
- `cloud-kms-mock` exercises the alias/handle interface without cloud credentials — do not market live cloud custody from the mock alone.
- PQC algorithms remain on noble/sealed providers until a PKCS#11 module or wired OpenSSL OQS path advertises PQ mechanisms.
- Optional OpenSSL PQ interop cell (`opensslPqInteropCell`) soft-skips without OQS; `pqcBackend` stays `noble-fips-algorithms` until dispatch is wired.

## How to re-verify

```bash
npm run test:gate:pqc
npm run test:pkcs11
npm run cloud-kms:mock-evidence
npm run pqc -- hsm probe
npm run pqc -- openssl probe
```
