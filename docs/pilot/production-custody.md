# Production custody (enterprise-usable path)

**Not a certification.** This document explains how to run PQC Migrate with **production-usable key custody** (AWS KMS and/or vendor PKCS#11) without claiming FIPS 140-3 or lab attestation.

**Invariants:** SoftHSM ≠ physical HSM · mock cloud KMS ≠ live integration · LocalStack ≠ customer AWS compliance · KATs/self-tests ≠ FIPS validation.

Platform version stays **0.1.0**. Independent custody product advances via `gates/hsm-kms/GATE.md`.  
**Authoritative provider states:** [`../migration/provider-compatibility.md`](../migration/provider-compatibility.md) — `aws-kms` is **not** LIVE-SERVICE-VERIFIED until `docs/evidence/cloud-kms-soak-latest.json` exists with honest `live: true`.

## What “production-usable” means here

| Allowed | Not allowed |
|---------|-------------|
| AWS KMS–wrapped ML-KEM secrets (`aws-kms`) | Marketing SoftHSM as hardware HSM |
| Vendor PKCS#11 module via `PKCS11_MODULE` | Whole-product FIPS claim |
| `PQC_PRODUCTION=1` go/no-go refusing mock/dev defaults | Auto-replacing production certificates |
| LocalStack soak as **adapter proof** | Treating LocalStack as customer AWS compliance |

## Configure AWS KMS (live)

Set (Cursor secrets use the `PQC_CLOUD_KMS_*` names):

| Variable | Purpose |
|----------|---------|
| `PQC_CLOUD_KMS_PROVIDER` | `aws` (or omit to auto-select when configured) |
| `PQC_CLOUD_KMS_KEY_ID` | CMK id / ARN / alias |
| `PQC_CLOUD_KMS_REGION` | e.g. `us-east-1` |
| `PQC_CLOUD_KMS_ACCESS_KEY_ID` | Access key (or rely on ambient AWS chain if present) |
| `PQC_CLOUD_KMS_SECRET_ACCESS_KEY` | Secret |
| `PQC_CLOUD_KMS_SESSION_TOKEN` | Optional |
| `PQC_CLOUD_KMS_ENDPOINT` | Optional LocalStack URL (`http://127.0.0.1:4566`) |
| `PQC_KMS_MASTER_KEY` | Required in production mode for any residual local sealed ops (≥32 chars, not the dev default) |
| `PQC_PRODUCTION` | `1` to enforce go/no-go |

```bash
npm run cloud-kms:mock-evidence              # always (live: false)
npm run test:cloud-kms-soak                  # endurance harness unit tests
npm run cloud-kms:soak-endurance-fixture     # account-less fixture self-check (does not write soak evidence)
npm run cloud-kms:soak-evidence              # requires AWS or LocalStack; PQC_CLOUD_KMS_SOAK_ITERATIONS (default 5)
npm run custody:production-check             # with PQC_PRODUCTION=1
```

## Configure vendor PKCS#11 (hardware)

```bash
export PKCS11_MODULE=/path/to/vendor/lib.so
# Do not point at SoftHSM if you need hardware claims
npm run test:pkcs11
```

SoftHSM remains the CI **fixture**. For production mode SoftHSM is rejected unless `PQC_ALLOW_SOFTHSM_PRODUCTION=1` (lab escape hatch).

## Promote GATE `0.2.0-cloud`

1. Mock evidence on disk  
2. Soak evidence from the endurance harness with `live: true` and `roundTripOk: true` (fixture-mock reports are ineligible)  
3. Update `gates/hsm-kms/GATE.md` product version to `0.2.0-cloud` in the same change as the soak artifact  
4. Keep `certifiedClaimAllowed: false` / FIPS not claimed  
5. SoftHSM remains a software fixture — soak promotion is cloud-KMS only  

## Honesty

Scanner green + soak green ≠ quantum-safe certified deployment. See `LIMITATIONS.md`, `docs/security/certification-readiness.md`, and `docs/pilot/progress-enterprise-readiness.md`.
