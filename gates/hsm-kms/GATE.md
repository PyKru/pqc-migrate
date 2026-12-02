# Gate: Enterprise key custody (HSM/KMS)

**Track:** 3  
**Product id:** `enterprise-key-custody`  
**Product version:** `0.1.0-software-sealed+pkcs11-softhsm+cloud-kms`  
**Platform product version:** `0.1.0` (no bump)  
**Hardware/cloud custody release:** `adapter-ready` (AWS KMS live path + SoftHSM fixture; promote to `0.2.0-cloud` when soak evidence is recorded)  
**Release-blocking for platform:** **no** (independent product)  
**Command:** `npm run test:gate:hsm-kms`

## Purpose

Enable enterprise adoption via handle/alias key custody. Software-sealed adapters remain the local-first baseline; SoftHSM is a **software PKCS#11 fixture**; AWS KMS (or LocalStack) wraps ML-KEM secrets for the cloud path.

## Exit criteria (software-sealed + adapter)

1. HSM provision returns handle; public material has `exportable: false`.  
2. Describe/public JSON contains no `secretKey` / `PRIVATE KEY` / sealed plaintext secrets.  
3. Decapsulate/sign use resident secrets; caller-supplied secret ignored.  
4. KMS alias encapsulate/decapsulate round-trip; describe has no secrets.  
5. Store files written under `.pqc-migrate/**` with restrictive mode intent.  
6. PKCS#11 probe returns structured result (pass or skip) without failing software gate.  
7. Product version string in this file must match gate test expectation.  
8. Cloud KMS mock evidence regenerable (`npm run cloud-kms:mock-evidence`).  
9. AWS KMS live adapter unit-tested (SDK mock); optional LocalStack/AWS soak via `npm run cloud-kms:soak-evidence`.  
10. `npm run custody:production-check` documents go/no-go (`PQC_PRODUCTION=1`).
11. Soak / endurance harness (`core/providers/cloud-kms-soak-harness.ts`) unit-tested; fixture self-check never claims `live: true`. Set `PQC_CLOUD_KMS_SOAK_ITERATIONS` (default 5; CI LocalStack uses 10).

## Promotion rules

| Version | Requires |
|---------|----------|
| `0.1.0-software-sealed` / `+pkcs11-softhsm` / `+cloud-kms` | Exit criteria above; SoftHSM software fixture required in `gate-hsm-kms` CI; AWS adapter present |
| `0.2.0-cloud` | Mock evidence **plus** `docs/evidence/cloud-kms-soak-latest.json` with `live: true` and `roundTripOk: true` from the soak endurance harness (AWS account **or** LocalStack CI soak). Fixture-mock reports are **not** eligible. |
| `0.2.0-pkcs11` | **Vendor hardware** PKCS#11 module integration tests in CI optional job **pass** (SoftHSM alone does not promote — it remains the 0.1.x fixture) |
| `1.0.0` | Customer-reference deployment + security assurance sign-off |

## Limitations owned

`L-HSM-01` … `L-HSM-04`  
Depth residual (scoped, not measured): `L-DEPTH-01` (`L-DEPTH-KMS-LIVE`) — live soak **`NOT_MEASURED`** / **`EXTERNAL`** until `docs/evidence/cloud-kms-soak-latest.json` exists with `live: true`. See `docs/limitations-depth/`.

## Status

**software-sealed + cloud-kms adapter-ready / partial** — SoftHSM PKCS#11 classical RSA verified as a **software fixture**; AWS KMS Encrypt/Decrypt wrap path implemented; soak/endurance harness landed (fixture ≠ live). Do not describe SoftHSM as “hardware validated.” Do not claim FIPS whole-product certification. Promote to `0.2.0-cloud` only when **live** soak evidence is on disk.

## SoftHSM in CI (L-HSM-04)

`gate-hsm-kms` on GitHub Actions:

1. `sudo apt-get install -y softhsm2 libsofthsm2`
2. Sets `PKCS11_MODULE` to the Debian multiarch `.so` when present
3. Runs `PQC_REQUIRE_SOFTHSM=1 npm run test:pkcs11` (fails if SoftHSM missing or RSA sign fails)

Local/dev without SoftHSM may still soft-skip. See `docs/getting-started/install.md`.

## Cloud KMS track

| Artifact | Status |
|----------|--------|
| `core/providers/cloud-kms-adapter.ts` | Dispatches `mock` \| `aws` |
| `core/providers/aws-kms-live.ts` | Live Encrypt/Decrypt wrap of ML-KEM secrets |
| Soak endurance harness | `core/providers/cloud-kms-soak-harness.ts` · `npm run test:cloud-kms-soak` · `npm run cloud-kms:soak-endurance-fixture` |
| Mock evidence | `npm run cloud-kms:mock-evidence` → `docs/evidence/cloud-kms-mock-latest.json` |
| Soak evidence | `npm run cloud-kms:soak-evidence` → `docs/evidence/cloud-kms-soak-latest.json` (live only; iterations via `PQC_CLOUD_KMS_SOAK_ITERATIONS`) |
| Production go/no-go | `npm run custody:production-check` · `docs/pilot/production-custody.md` |
| CI LocalStack soak | job `cloud-kms-localstack-soak` (optional→required for 0.2.0-cloud tag) |

Cert/TLS cutover stays assessment + sequencing only — never auto-replace production certificates. Limitation statuses move only with gate evidence. SoftHSM stays fixture-only — endurance harness does not reclassify SoftHSM as hardware.
