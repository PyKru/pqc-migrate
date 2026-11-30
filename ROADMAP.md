# ROADMAP.md — PQC Migrate

**Role:** development milestones, MVP acceptance criteria, and release planning.  
**Blueprint:** [`ARCHITECTURE.md`](./ARCHITECTURE.md)  
**Threat model:** [`THREAT_MODEL.md`](./THREAT_MODEL.md)  
**Agent instructions:** [`SKILL.md`](./SKILL.md)

---

## Release philosophy

1. Ship **working slices** with tests — not stubs that claim completion.  
2. **Discovery & assessment** remain the on-ramp product.  
3. Never enable destructive defaults.  
4. Do **not** mark a release “production-ready” solely because MVP tests pass.  
5. Keep Community / Enterprise / Ecosystem on **one cryptographic core**.  
6. Preserve **local-first** operation: Community releases must work on-prem / air-gapped without a vendor management plane.  
7. Keep providers **replaceable**; Enterprise features remain optional add-ons.  
8. Keep limitations **visible and measurable** ([`LIMITATIONS.md`](./LIMITATIONS.md)); never claim “no limitations.”  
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

Current public milestone: **0.1.0 Foundation** (implemented in this repository).  
Validation deepenings (E2E lifecycle, SoftHSM PKCS#11, evidence register) remain under **v0.1.0** — see [`docs/MILESTONE-0.1.0-VALIDATION-GAP.md`](./docs/MILESTONE-0.1.0-VALIDATION-GAP.md).  
Enterprise Pilot Readiness (install, Docker/K8s, operational audit, recovery, pilot estate) also stays under **v0.1.0** — see [`docs/MILESTONE-0.1.0-PILOT-READINESS.md`](./docs/MILESTONE-0.1.0-PILOT-READINESS.md), [`docs/pilot-readiness.md`](./docs/pilot-readiness.md), and [`skills/enterprise-pilot-readiness/SKILL.md`](./skills/enterprise-pilot-readiness/SKILL.md). Do not inflate the package version for these workstreams. Success metric: coherent E2E estate demo — not test-count inflation (preserve ≥123 baseline).

---

## Milestone 0.1.0 — Foundation Release

### Objective

Demonstrate that an organization can **discover** quantum-vulnerable cryptographic dependencies and **prepare** a safe post-quantum migration plan without disrupting legacy systems.

### MVP acceptance criteria

| # | Criterion | Status |
|---|-----------|--------|
| 1 | Repository architecture documented (`ARCHITECTURE.md`) | ✅ |
| 2 | Threat model published (`THREAT_MODEL.md`) | ✅ |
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

Detail checklist: [`docs/MILESTONE-0.1.0.md`](./docs/MILESTONE-0.1.0.md).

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

See [`docs/PRODUCTS.md`](./docs/PRODUCTS.md).

---

## Optional / external (not release blockers for 0.1.x)

- [ ] Native OQS OpenSSL PQC module dispatch (when available on target hosts)  
- [ ] Vendor SSO connector certifications  
- [ ] Commercial FIPS 140-3 lab attestation attachment  
- [ ] Public-CA PQ leaf interoperability pilots (operator-specific)  

---

## Agent reminder

Before implementing roadmap items: read **`SKILL.md`** (instructions) → follow **`ARCHITECTURE.md`** (blueprint) → respect **`THREAT_MODEL.md`** (boundaries) → update **this file** when milestone status changes.
