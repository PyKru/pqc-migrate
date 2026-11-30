# Phase: Enterprise Pilot Readiness

**Package version:** `0.1.0` (unchanged)  
**Phase name:** Enterprise Pilot Readiness  
**Nature:** Pilot preparation — **not** feature development  

---

## PQC Migrate v0.1.0 — Pilot preparation

The Foundation Release (v0.1.0) is implemented. The next milestone is **not** shipping new product capabilities. It is an organization **independently evaluating** PQC Migrate as an **infrastructure visibility and migration-planning** layer — safely transitioning toward standardized PQC, without marketing RSA drop-in replacement or immediate RSA-2048 obsolescence.

| Item | Status |
|------|--------|
| Version remains **0.1.0** | ✅ |
| **224-test** suite preserved (floor ≥157) | ✅ |
| Four progressive validation gates passing | ✅ `npm run test:gates` |
| Enterprise pilot skill created and linked | ✅ [`skills/enterprise-pilot-readiness/SKILL.md`](../../skills/enterprise-pilot-readiness/SKILL.md) |
| Feature expansion intentionally deprioritized | ✅ |

---

## What this phase optimizes for

1. Reproducible installation and deployment  
2. Coherent assessment of a realistic enterprise estate  
3. Operational resilience (backup / restore / interrupted recovery)  
4. Evidence integrity (correlated, secret-free audit export)  
5. Honest security bounds (SoftHSM ≠ hardware; pilot ≠ certified)  

**Success metric:** one carefully selected organization independently evaluates the product and trusts the outputs as migration-planning input — not a higher test count, version bump, or “RSA is obsolete” claim.

**After RSA urgency Waves 1–4:** refresh evidence with `estate:assess --posture elevated` + `pilot:acceptance-snapshot`, keep design-partner invite to **one** org, and treat `cloud-kms-mock` as optional custody-track scaffolding only (not `0.2.0-cloud` promotion). SoftHSM is required in `gate-hsm-kms` CI; fuzz corpus + TLS ALPN/SNI matrices landed under v0.1.0 without a version bump.

## What this phase is not

- Not `0.2.0` Assurance Hardening  
- Not `1.0.0` Enterprise Readiness (RBAC/IdP productization)  
- Not a mandate to add engines, providers, or UI features  
- Not production certification  

## Authoritative pointers

| Doc | Role |
|-----|------|
| [`skills/enterprise-pilot-readiness/SKILL.md`](../../skills/enterprise-pilot-readiness/SKILL.md) | Agent instructions for this phase |
| [`docs/pilot/enterprise-pilot-acceptance.md`](./enterprise-pilot-acceptance.md) | **Pilot acceptance report** (design-partner artifact) |
| [`docs/pilot/design-partner-invite.md`](./design-partner-invite.md) | Next human step: invite **one** design partner |
| [`docs/pilot/pilot-readiness.md`](./pilot-readiness.md) | Deliverable map + verify commands |
| [`docs/milestones/MILESTONE-0.1.0-PILOT-READINESS.md`](../milestones/MILESTONE-0.1.0-PILOT-READINESS.md) | Workstream criteria under v0.1.0 |
| [`examples/enterprise-estate`](../../examples/enterprise-estate) | Realistic estate for the demo |
| [`roadmap.md`](../design/roadmap.md) | Milestone map (version tags unchanged) |

---

*Entered Enterprise Pilot Readiness while retaining package version 0.1.0.*
