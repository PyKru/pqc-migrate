# Provider capability matrix (v0.1.0) — centralized SoT

**Product version:** `0.1.0`  
**Git commit (matrix refresh):** `0f02005a6b317e7a29d9cf58cf469985ef2510c4`  
**Role:** Single authoritative place for **verified** provider capabilities. README, pilot docs, custody docs, and acceptance reports must agree with this matrix — do not invent stronger language elsewhere.

**Honesty invariants:** SoftHSM ≠ physical HSM · `cloud-kms-mock` ≠ live cloud · LocalStack ≠ production AWS · KATs ≠ FIPS validation.

Runtime locks: [`docs/cri-softhsm-honesty-01/`](../cri-softhsm-honesty-01/) · [`docs/cri-cloud-kms-honesty-01/`](../cri-cloud-kms-honesty-01/) · [`docs/cri-sealed-custody-honesty-01/`](../cri-sealed-custody-honesty-01/) (`npm run pqc -- custody status`).

---

## Capability-state definitions

| State | Meaning |
|-------|---------|
| **IMPLEMENTED** | Code path exists behind a stable provider id / facade in this repository. |
| **UNIT-TESTED** | Covered by automated unit or gate tests in CI without external services. |
| **SIMULATED** | Emulates an external API shape; `live: false`; must never be described as production custody. |
| **LOCAL-INTEGRATION-TESTED** | Exercised against a real local process/library (e.g. SoftHSM2 PKCS#11) in CI/lab. |
| **LIVE-SERVICE-VERIFIED** | Successful operations against a real remote service (or LocalStack soak) are recorded in `docs/evidence/*` with `live: true` (or equivalent) and a UTC timestamp. |
| **HARDWARE-VERIFIED** | Successful operations against a physical HSM / vendor token are recorded. SoftHSM never qualifies. |
| **EXTERNAL-VALIDATION-REQUIRED** | Engineering checks exist; third-party / lab / FIPS attestation is still required before regulated language. |
| **NOT-SUPPORTED** | Explicitly out of scope for this provider id in v0.1.0. |

An AWS SDK dependency alone does **not** imply **LIVE-SERVICE-VERIFIED**.  
A LocalStack success does **not** imply production AWS validation.  
Mark **LIVE-SERVICE-VERIFIED** only when evidence artifacts prove it.

---

## Matrix

| Provider id | Backend class | Capability states | ML-KEM | ML-DSA | RSA classical | Non-export handles | Hardware-backed | Release language |
|-------------|---------------|-------------------|--------|--------|---------------|--------------------|-----------------|------------------|
| `noble-post-quantum` | JS (@noble/post-quantum) | IMPLEMENTED · UNIT-TESTED · EXTERNAL-VALIDATION-REQUIRED | verified (512/768/1024) | verified (44/65/87) | n/a (via openssl/node) | n/a | **no** | default PQC |
| `openssl` | Node/OpenSSL classical | IMPLEMENTED · UNIT-TESTED | NOT-SUPPORTED here | NOT-SUPPORTED here | verified | n/a | **no** | classical path |
| `hsm-sealed` | local sealed software HSM | IMPLEMENTED · UNIT-TESTED · SIMULATED (software boundary) | via noble inside boundary | via noble | n/a | verified | **no** | local-first |
| `local-sealed-kms` | local sealed KMS API shape | IMPLEMENTED · UNIT-TESTED · SIMULATED | via noble | n/a | n/a | verified | **no** | local-first |
| `softhsm2-pkcs11` | PKCS#11 SoftHSM2 | IMPLEMENTED · LOCAL-INTEGRATION-TESTED | **NOT-SUPPORTED** | **NOT-SUPPORTED** | RSA-2048 sign/verify verified | verified (`CKA_EXTRACTABLE=false`) | **no** (software token) | CI/lab **fixture** |
| `cloud-kms-mock` | Account-less cloud KMS API shape | IMPLEMENTED · UNIT-TESTED · SIMULATED | via noble path | n/a | n/a | describe has no secrets | **no** (`live: false`) | **scaffolding only** |
| `aws-kms` | AWS KMS Encrypt/Decrypt **wrap** of ML-KEM secret | IMPLEMENTED · UNIT-TESTED (mocked SDK) · **not** LIVE-SERVICE-VERIFIED on this host | keygen in-process (noble); wrap via KMS when configured | n/a | n/a | describe has no secrets | cloud CMK/HSM ≠ our FIPS claim | **live adapter** when credentials/endpoint set; GATE `0.2.0-cloud` only after soak evidence |
| Vendor PKCS#11 (non-SoftHSM module) | Operator-supplied `PKCS11_MODULE` | IMPLEMENTED (interface) · EXTERNAL-VALIDATION-REQUIRED · HARDWARE-VERIFIED **only** with device evidence | depends on module | depends on module | depends on module | depends on module | only if module + device proven | production go/no-go path via `PQC_PRODUCTION=1` |

---

## SoftHSM (software PKCS#11 fixture)

| Topic | Truth in v0.1.0 |
|-------|-----------------|
| Integration | Real PKCS#11 via `pkcs11js` → SoftHSM2 (`libsofthsm2.so`) — not a fake object graph |
| Initialization | Lab conf under `.pqc-migrate/softhsm/` (atomic create); CI installs SoftHSM2 |
| Supported ops | Classical RSA-2048 sign/verify; non-extractable handles tested |
| PQC | ML-KEM / ML-DSA **NOT-SUPPORTED** on SoftHSM path |
| Hardware | **Never** a physical HSM — software token only |
| Evidence | `npm run test:pkcs11` · gate `hsm-kms` · REGISTER `EV-PKCS11` |

---

## AWS KMS (live adapter vs mock)

| Capability | Status |
|------------|--------|
| AWS SDK client init (`@aws-sdk/client-kms`) | IMPLEMENTED (`core/providers/aws-kms-live.ts`) |
| Auth via env (`PQC_CLOUD_KMS_*` / `AWS_*`) | IMPLEMENTED |
| Key identification (`PQC_CLOUD_KMS_KEY_ID`) | IMPLEMENTED |
| Encrypt / Decrypt wrap of ML-KEM secret | IMPLEMENTED in adapter |
| Envelope / describe without leaking secrets | IMPLEMENTED (`exportable: false`) |
| Error handling + audit events | IMPLEMENTED |
| Mock execution (`cloud-kms-mock`) | SIMULATED · evidence `docs/evidence/cloud-kms-mock-latest.json` (`live: false`) |
| LocalStack execution | Supported when `PQC_CLOUD_KMS_ENDPOINT` set — still not production AWS |
| Soak / endurance harness | IMPLEMENTED · UNIT-TESTED (`core/providers/cloud-kms-soak-harness.ts`; fixture ≠ live) |
| Live AWS / LocalStack soak recorded here | **No** — `docs/evidence/cloud-kms-soak-latest.json` **absent** → **not** LIVE-SERVICE-VERIFIED |
| GATE `0.2.0-cloud` promotion | Blocked until live soak evidence with `live: true` + `roundTripOk: true` (fixture-mock endurance is not enough) |

### Do not blur

| Claim | Truth |
|-------|-------|
| `cloud-kms-mock` proves live AWS/GCP/Azure custody | **False** |
| `aws-kms` adapter exists | **True** |
| Adapter-ready means GATE-promoted `0.2.0-cloud` | **False** |
| SoftHSM is a hardware HSM | **False** |
| Production go/no-go | `PQC_PRODUCTION=1` + `npm run custody:production-check` ([`production-custody.md`](../pilot/production-custody.md)) |

---

## Vendor PKCS#11

| Layer | Status |
|-------|--------|
| PKCS#11 interface compatibility | IMPLEMENTED (SoftHSM path proves wiring) |
| SoftHSM software-token integration | LOCAL-INTEGRATION-TESTED |
| Vendor library integration | Operator supplies non-SoftHSM `PKCS11_MODULE` |
| Actual hardware-backed operation | HARDWARE-VERIFIED **only** with device + evidence — **not claimed** in v0.1.0 default |

---

## How to re-verify

```bash
npm run test:gate:pqc
npm run test:pkcs11
npm run cloud-kms:mock-evidence
npm run test:cloud-kms-soak
npm run cloud-kms:soak-endurance-fixture
# optional, partner/lab credentials only — skipped on this evidence host:
# PQC_CLOUD_KMS_SOAK_ITERATIONS=10 npm run cloud-kms:soak-evidence
npm run pqc -- hsm probe
npm run pqc -- openssl probe
# Honesty lock: CRI-OPENSSL-HONESTY-01 / npm run test:openssl-honesty
# (classical≠PQ · detect≠execute · noble-fips-algorithms ≠ FIPS 140-3)
npm run custody:production-check
```

Machine status helper: `core/providers/custody-status.ts` (`scaffolded-mock` | `aws-configured` | `soak-recorded`).
