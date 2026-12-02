# Implementation evidence register (v0.1.0)

**Authoritative register** for implementation and verification status.  
**Package version:** `0.1.0` (do not bump for documentation-only work)  
**Minimum test baseline:** ≥157 · **Exact observed suite:** **224** (`npm test`, 2026-11-30 — includes P0 assurance remediation)  
**Git commit (this refresh):** `0f02005a6b317e7a29d9cf58cf469985ef2510c4`  
**Host:** Linux 6.12.113+ x86_64 · Node.js v22.23.4  

**Kinds of content**

| Kind | Meaning |
|------|---------|
| **Generated** | Machine-written JSON under `docs/evidence/*.json` from a named command — timestamps must match real execution |
| **Manual** | Human-authored Markdown (this file, pilot docs) — must cite generated artifacts, never invent exit codes or timestamps |

**Never store** private keys, credentials, tokens, passwords, or customer secrets in evidence.

Provider truth SoT: [`docs/migration/provider-compatibility.md`](../migration/provider-compatibility.md).

---

## Required fields (per generated run)

Where applicable, generated artifacts and the verification log below record:

Evidence ID · product version · git SHA · UTC timestamp · OS · Node.js · command · exit status · test count · gate result · provider id · execution mode · artifact path · known limitations.

---

## Register

| ID | Claim | Command | Exit (this host) | Mode / provider | Artifact | Limitations |
|----|-------|---------|------------------|-----------------|----------|-------------|
| EV-BASE-224 | Unit/integration suite green — **224** tests (floor ≥157) | `npm test` | 0 | n/a | CI / `/tmp` log · this register | Floor is 157; includes P0 remediation suite |
| EV-ASSURE-01 | Production-grade migration assurance (process-crash rollback) | `npm run test:assurance` / `demo:migration-assurance` | 0 | n/a | `docs/migration/production-grade-assurance.md` | Durable rollback via child exit 77 — not in-process-only |
| EV-ASSURE-02 | Adversarial assurance verification (6 property classes) | `npm run test:assurance:adversarial` | 0 | n/a | `docs/migration/production-grade-assurance.md` | Tested properties ≠ production readiness / certification |
| EV-ASSURE-03 | Independent adversarial review of `migration/assurance/*` | docs-only review @ `c0cf57b` | n/a | n/a | `docs/migration/adversarial-assurance-review.md` | 3 High findings identified |
| EV-ASSURE-04 | P0 security remediation (ADV-001/002/003 + commit + skipLock) | `vitest …p0-remediation` + full suite | 0 | n/a | `docs/migration/p0-security-remediation.md` | High findings closed in code; three trust layers |
| EV-GATES | Four progressive gates green | `npm run test:gates` | 0 | n/a | `gates/*/GATE.md` | Gate pass ≠ certification |
| EV-E2E | Full lifecycle on synthetic estate | `npm run test:e2e` | 0 | synthetic | `examples/e2e-estate` | Synthetic only |
| EV-PQC-SELF | ML-KEM/ML-DSA self-tests | `npm run pqc -- selftest` | (on demand) | `noble-post-quantum` | stdout JSON | ≠ FIPS |
| EV-PQC-KAT | Official-style KATs + combiner | `npm run pqc -- kats` | (on demand) | `noble-post-quantum` | stdout JSON | ≠ FIPS |
| EV-PKCS11 | SoftHSM RSA sign/verify | `npm run test:pkcs11` | 0 | `softhsm2-pkcs11` LOCAL-INTEGRATION | SoftHSM token | SoftHSM ≠ hardware |
| EV-BENCH | Microbenchmarks | `npm run bench` | (on demand) | n/a | `docs/evidence/performance-latest.json` | Lab machine only |
| EV-CLAIMS | Claim verifier | `npm run evidence` | 0 | n/a | `docs/evidence/claims-latest.json` | Generated 2026-11-30T05:26:15Z |
| EV-LIMIT | Limitations snapshot | `npm run limitations:status` | 0 | n/a | `docs/evidence/limitations-status.json` | Keep LIMITATIONS.md visible |
| EV-INSTALL | Clean install smoke | `npm run install:smoke` | 0 | n/a | stdout JSON | Node 20/22/24 |
| EV-DEPLOY | Docker/K8s structural validation | `npm run deploy:validate` | 0 | templates | `deployment/**` | Structural ≠ cluster soak |
| EV-PILOT | Enterprise pilot validation | `npm run pilot:validate` | 0 | `examples/pilot-estate` | stdout JSON | Synthetic |
| EV-ESTATE | Enterprise estate assessment (elevated) | `npm run estate:assess -- --posture elevated` | 0 | synthetic estate | `docs/evidence/enterprise-estate-latest.json` | Scores ≠ security guarantee; posture ≠ break proof |
| EV-ACCEPT | Pilot acceptance snapshot | `npm run pilot:acceptance-snapshot -- --posture elevated` | 0 | synthetic | `docs/evidence/pilot-acceptance-snapshot.json` · [`enterprise-pilot-acceptance.md`](../pilot/enterprise-pilot-acceptance.md) | CONDITIONAL ACCEPT |
| EV-CLOUD-MOCK | Account-less cloud KMS mock | `npm run cloud-kms:mock-evidence` | 0 | `cloud-kms-mock` SIMULATED | `docs/evidence/cloud-kms-mock-latest.json` | `live: false` — not AWS |
| EV-CLOUD-SOAK-HARNESS | Soak/endurance harness unit + fixture | `npm run test:cloud-kms-soak` · `npm run cloud-kms:soak-endurance-fixture` | 0 | harness fixture | (no soak artifact written) | Fixture ≠ live; SoftHSM fixture-only |
| EV-CLOUD-SOAK | Live AWS/LocalStack soak | `npm run cloud-kms:soak-evidence` | **SKIPPED** (no credentials / no artifact) | `aws-kms` | `docs/evidence/cloud-kms-soak-latest.json` **absent** | Not LIVE-SERVICE-VERIFIED; harness ready; depth residual `L-DEPTH-01` **NOT_MEASURED** / **EXTERNAL** |
| EV-LIM-DEPTH | LIMITATIONS depth scope (live KMS / CAVP / org soak) | `npm run limitations:depth-scope` | 0 | n/a | `docs/evidence/limitations-depth-scope.json` · [`limitations-depth/`](../limitations-depth/) | Scope complete ≠ measured; no fabricated CAVP/soak |
| EV-FUZZ | Security fuzz / corpus | `npm run test:fuzz` | 0 | n/a | `tests/security/` | Lab corpus |
| EV-LINT | ESLint | `npm run lint` | 0 (warnings only) | n/a | stdout | 5 unused-var warnings |
| EV-BUILD | Next.js production build | `npm run build` | 0 | n/a | `.next/` | n/a |
| EV-DESIGN | Design-partner invite ready (one org) | Human handoff | n/a | Manual | [`design-partner-invite.md`](../pilot/design-partner-invite.md) · checklist | Owner sends invite — agents do not |

---

## Latest generated artifact timestamps (this host)

| Artifact | UTC timestamp | Notes |
|----------|---------------|-------|
| `claims-latest.json` | 2026-11-30T05:26:15.188Z | `readyForExternalReview: true` |
| `enterprise-estate-latest.json` | 2026-11-30T05:26:32.564Z (`assessedAt`) | discoveryTotal **45** · org score **64** · maturity **3** · posture **elevated** |
| `pilot-acceptance-snapshot.json` | 2026-11-30T05:26:35.334Z | baseline org 54 → elevated 64 |
| `cloud-kms-mock-latest.json` | 2026-11-30T05:26:36.667Z | `live: false` |
| `cloud-kms-soak-latest.json` | — | **Not present** — live soak skipped (endurance harness available; fixture self-check does not write this file) |

---

## Reproduction (independent reviewer)

See [`docs/pilot/reference-estate-demo.md`](../pilot/reference-estate-demo.md).

```bash
git checkout 0f02005a6b317e7a29d9cf58cf469985ef2510c4   # or latest main at/after this SHA
npm ci
npm run install:smoke && npm run deploy:validate
npm test                    # expect 178
npm run test:gates
npm run estate:assess -- --posture elevated
npm run pilot:acceptance-snapshot -- --posture elevated
npm run evidence
```
