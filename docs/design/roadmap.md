# ROADMAP.md — PQC Migrate

**Role:** development milestones, MVP acceptance criteria, and release planning.  
**Blueprint:** [`docs/design/architecture.md`](./architecture.md)  
**Threat model:** [`docs/design/threat-model.md`](./threat-model.md)  
**Agent instructions:** [`SKILL.md`](../../SKILL.md)

---

## Release philosophy

1. Ship **working slices** with tests — not stubs that claim completion.  
2. **Discovery & assessment** remain the on-ramp product.  
3. Never enable destructive defaults.  
4. Do **not** mark a release “production-ready” solely because MVP tests pass.  
5. Keep Community / Enterprise / Ecosystem on **one cryptographic core**.  
6. Preserve **local-first** operation: Community releases must work on-prem / air-gapped without a vendor management plane.  
7. Keep providers **replaceable**; Enterprise features remain optional add-ons.  
8. Keep limitations **visible and measurable** ([`LIMITATIONS.md`](../../LIMITATIONS.md)); never claim “no limitations.”  
9. **Runtime visibility** and **HSM/KMS custody** are independent products with their own gates/versions under `gates/` — platform tags must not silently declare them complete.  

### Independent release gates

| Gate | Command | Blocks platform 0.x tag? |
|------|---------|---------------------------|
| PQC correctness | `npm run test:gate:pqc` | Yes |
| Runtime visibility | `npm run test:gate:runtime` | No (independent product) |
| HSM/KMS custody | `npm run test:gate:hsm-kms` | No (independent product) |
| Security assurance | `npm run test:gate:security` | Yes (honesty/evidence) |

Snapshot: `npm run limitations:status`

---

## Milestone map

| Version | Name | Objective |
|---------|------|-----------|
| **0.1.0** | Foundation Release | Discover estate → assess risk → plan safe migration |
| **0.2.0** | Assurance Hardening | Deeper KATs/fuzz, provenance signing ops, SSO hooks |
| **0.3.0** | Provider Expansion | Optional OQS/OpenSSL PQC dispatch when modules exist |
| **1.0.0** | Enterprise Readiness | Multi-env RBAC/IdP, hardened audit export, operator runbooks |

**Package version:** `0.1.0`  
**Active phase:** **Enterprise Pilot Readiness** (pilot preparation — not feature development)  
See [`docs/pilot/PHASE-ENTERPRISE-PILOT-READINESS.md`](../pilot/PHASE-ENTERPRISE-PILOT-READINESS.md).

Foundation (0.1.0) is implemented. Validation deepenings and pilot prep remain under **v0.1.0** — [`docs/milestones/MILESTONE-0.1.0-VALIDATION-GAP.md`](../milestones/MILESTONE-0.1.0-VALIDATION-GAP.md), [`docs/milestones/MILESTONE-0.1.0-PILOT-READINESS.md`](../milestones/MILESTONE-0.1.0-PILOT-READINESS.md), [`docs/pilot/pilot-readiness.md`](../pilot/pilot-readiness.md), [`skills/enterprise-pilot-readiness/SKILL.md`](../../skills/enterprise-pilot-readiness/SKILL.md).

| Pilot-prep gate | Expectation |
|-----------------|-------------|
| Version | Remains **0.1.0** |
| Tests | **184** tests green (floor ≥157) |
| Progressive gates | Four gates passing (`npm run test:gates`) |
| Skill | Enterprise pilot skill created and linked |
| Features | Expansion **intentionally deprioritized** |

Success metric: coherent E2E estate demo (deploy / operate / trust) — not test-count inflation or a version bump.

**Landed under v0.1.0 (keep version pinned):** RSA urgency Waves 1–4; pilot evidence + design-partner invite pack; SoftHSM required in `gate-hsm-kms` CI (L-HSM-04 mitigated); fuzz PEM/DER/TLS corpus; TLS ALPN/SNI matrices; external interop program (`mlkem`/`mldsa-wasm` + evidence under `docs/evidence/external/`); optional OpenSSL PQ execution behind `PQC_OPENSSL_PQ_EXEC=1`. **Still open:** human design-partner invite; live cloud KMS soak (`0.2.0-cloud`); vendor PKCS#11 (`0.2.0-pkcs11`); third-party lab attestation.

---

## Milestone 0.1.0 — Foundation Release

### Objective

Demonstrate that an organization can **discover** quantum-vulnerable cryptographic dependencies and **prepare** a safe post-quantum migration plan without disrupting legacy systems.

### MVP acceptance criteria

| # | Criterion | Status |
|---|-----------|--------|
| 1 | Repository architecture documented (`docs/design/architecture.md`) | ✅ |
| 2 | Threat model published (`docs/design/threat-model.md`) | ✅ |
| 3 | Cryptographic provider abstraction | ✅ |
| 4 | RSA discovery operational | ✅ |
| 5 | X.509 certificate inspection operational | ✅ |
| 6 | TLS assessment operational | ✅ |
| 7 | SSH assessment operational | ✅ |
| 8 | Cryptographic inventory generated | ✅ |
| 9 | ML-KEM integration tested | ✅ |
| 10 | ML-DSA integration tested | ✅ |
| 11 | Risk assessment + recommendations | ✅ |
| 12 | Maturity model Levels 0–5 | ✅ |
| 13 | JSON / YAML / HTML / CSV reporting | ✅ |
| 14 | Migration simulate / proof / authorized execute | ✅ |
| 15 | Rollback / checkpoint restore | ✅ |
| 16 | Automated tests passing | ✅ |
| 17 | CI configured | ✅ |
| 18 | Security docs + evidence pack | ✅ |
| 19 | No destructive operations by default | ✅ |

Detail checklist: [`docs/milestones/MILESTONE-0.1.0.md`](../milestones/MILESTONE-0.1.0.md).

### Verify 0.1.0 locally

```bash
npm test
npm run pqc -- report --path ./examples/sample-estate --format html --out /tmp/pqc.html
npm run pqc -- maturity --path ./examples/sample-estate
npm run pqc -- validate
npm run evidence
```

---

## Phase plan (skill-aligned)

### Phase 1 — Foundation ✅

Architecture, threat model, providers, registry, CI, security documentation.

### Phase 2 — Discovery MVP ✅

RSA/certs/TLS/SSH/inventory; multi-format reporting.

### Phase 3 — Risk Assessment ✅

Scoring, dependency maps, HNDL, recommendations, maturity.

### Phase 4 — PQC Integration ✅

ML-KEM, ML-DSA, SLH-DSA eval, hybrid envelopes/KEM, self-tests/KATs.

### Phase 5 — Compatibility & Migration ✅

Compatibility matrix, cert/TLS workflows, simulate/execute/rollback/validation.

### Phase 6 — Enterprise Platform ✅ (slice) / deepen in 0.2+

Dashboard, policy packs, orchestration, RBAC, compliance templates.  
**Next:** multi-environment tenancy, IdP SSO certification paths.

### Phase 7 — Global Ecosystem ✅ (slice) / deepen in 0.3+

SDKs, deploy packs, integration adapters.  
**Next:** plugin marketplace patterns, i18n, native OQS dispatch.

---

## Planned releases

### 0.2.0 — Assurance Hardening

**Goals**

- Expand fuzzing and vector packs  
- Detached signed release provenance in CI  
- IdP group → RBAC mapping examples  
- Stronger SIEM-friendly audit export  

**Exit criteria**

- Security test folder gates in CI  
- Provenance artifact attached to tags  
- Documented IdP mapping runbook  

### 0.3.0 — Provider Expansion

**Goals**

- Optional OpenSSL OQS (or equivalent) PQC module dispatch  
- Clear probe labels when native module is active  
- Interop notes per tested module version  

**Exit criteria**

- Provider status flips only when dispatch is real  
- KATs run against native path when present  

### 1.0.0 — Enterprise Readiness

**Goals**

- Multi-environment policy & orchestration  
- Operator runbooks for cutover/rollback  
- External review artifacts expected under `docs/evidence/external/`  

**Exit criteria**

- Enterprise deployment guide completed for reference architectures  
- No silent downgrade paths; authz mandatory for mutate  
- Explicit statement of what is *not* certified (FIPS module, CA PQ leaves)  

---

## Product strategy timeline

| Line | 0.1.0 | 0.2.0 | 1.0.0 |
|------|-------|-------|-------|
| Community | Engines + CLI + reports | Hardened tests | Stable APIs |
| Enterprise | Dashboard + policy + orch | IdP/RBAC depth | Multi-env ops |
| Ecosystem | SDKs + deploy packs | More adapters | Plugin patterns |

See [`docs/design/PRODUCTS.md`](./PRODUCTS.md).

---

## Optional / external (not release blockers for 0.1.x)

- [ ] Native OQS OpenSSL PQC module dispatch (when available on target hosts)  
- [ ] Vendor SSO connector certifications  
- [ ] Commercial FIPS 140-3 lab attestation attachment  
- [ ] Public-CA PQ leaf interoperability pilots (operator-specific)  

---

## Agent reminder

Before implementing roadmap items: read **`SKILL.md`** (instructions) → follow **`docs/design/architecture.md`** (blueprint) → respect **`docs/design/threat-model.md`** (boundaries) → update **this file** when milestone status changes.
