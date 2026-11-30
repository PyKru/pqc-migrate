# Gate: Enterprise key custody (HSM/KMS)

**Track:** 3  
**Product id:** `enterprise-key-custody`  
**Product version:** `0.1.0-software-sealed+pkcs11-softhsm`  
**Platform product version:** `0.1.0` (no bump)  
**Hardware/cloud custody release:** `not-released` (SoftHSM is software PKCS#11, not hardware)  
**Release-blocking for platform:** **no** (independent product)  
**Command:** `npm run test:gate:hsm-kms`

## Purpose

Enable enterprise adoption via handle/alias key custody. Software-sealed adapters are a **deliberate** first product; PKCS#11 and cloud KMS are later product versions.

## Exit criteria (software-sealed)

1. HSM provision returns handle; public material has `exportable: false`.  
2. Describe/public JSON contains no `secretKey` / `PRIVATE KEY` / sealed plaintext secrets.  
3. Decapsulate/sign use resident secrets; caller-supplied secret ignored.  
4. KMS alias encapsulate/decapsulate round-trip; describe has no secrets.  
5. Store files written under `.pqc-migrate/**` with restrictive mode intent.  
6. PKCS#11 probe returns structured result (pass or skip) without failing software gate.  
7. Product version string in this file must match gate test expectation.

## Promotion rules

| Version | Requires |
|---------|----------|
| `0.1.0-software-sealed` / `+pkcs11-softhsm` | Exit criteria above; SoftHSM software fixture required in `gate-hsm-kms` CI |
| `0.2.0-pkcs11` | **Vendor hardware** PKCS#11 module integration tests in CI optional job **pass** (SoftHSM alone does not promote — it remains the 0.1.x fixture) |
| `0.2.0-cloud` | Account-less mock (scaffolded) **plus** one live cloud KMS soak evidence pack |
| `1.0.0` | Customer-reference deployment + security assurance sign-off |

## Limitations owned

`L-HSM-01` … `L-HSM-04`

## Status

**software-sealed / partial** — SoftHSM PKCS#11 classical RSA verified when available as a **software fixture**; do not describe as “hardware validated” or “real HSM done.”

## SoftHSM in CI (L-HSM-04)

`gate-hsm-kms` on GitHub Actions:

1. `sudo apt-get install -y softhsm2 libsofthsm2`
2. Sets `PKCS11_MODULE` to the Debian multiarch `.so` when present
3. Runs `PQC_REQUIRE_SOFTHSM=1 npm run test:pkcs11` (fails if SoftHSM missing or RSA sign fails)

Local/dev without SoftHSM may still soft-skip. See `docs/install.md`.

## Wave 4 prioritization (rsa-urgency-readiness)

| Priority | Path | Gate promotion target |
|----------|------|------------------------|
| **1 (preferred)** | One real **cloud KMS** adapter behind the existing alias/handle interface (same non-export describe contracts) | `0.2.0-cloud` |
| 2 (alternate) | Vendor **PKCS#11** hardware module (SoftHSM remains fixture-only) | `0.2.0-pkcs11` |

### Cloud KMS track scaffolding (not a promotion)

| Artifact | Status |
|----------|--------|
| `core/providers/cloud-kms-adapter.ts` | Account-less **mock** (`provider: cloud-kms-mock`, `live: false`) |
| Evidence | `npm run cloud-kms:mock-evidence` → `docs/evidence/cloud-kms-mock-latest.json` |
| Live AWS/GCP/Azure | **not integrated** |
| GATE product version | Remains `0.1.0-software-sealed+…` until soak evidence lands |

Promotion to `0.2.0-cloud` still requires: recorded account-less mock (done as scaffold) **plus** one live soak evidence pack and green optional CI job — do not market “real cloud KMS” from the mock alone.

Cert/TLS cutover stays assessment + sequencing only — never auto-replace production certificates. Limitation statuses (`L-HSM-01`…`L-HSM-04`) move only with gate evidence.
