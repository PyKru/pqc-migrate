---
cursor:
  subagentId: "bc-0a8af03d-e9dc-5d8e-a8af-8137ad6cff78"
---

# CRI ENTERPRISE READINESS TRANSFORM — TRANSFORM-05

**Status:** AUTHORIZED by Krutik Shah (2026-12-13) — **CRITICAL ONE-PR OVERRIDE**.  
**Controlling override:** [TRANSFORM-05-ONE-PR-OVERRIDE.md](./TRANSFORM-05-ONE-PR-OVERRIDE.md)

**SoT:** Origin `krutik-shah/pqc-migrate` (maps to GitHub `PyKru/pqc-migrate`)

**Delivery:** **ONE** baseline → **ONE** transformation branch → **ALL** authorized implementation → **ALL** validation → **ONE** final PR.  
**Prohibited:** tip-floor / CBOM-micro intermediate PRs · ending after one workstream · asking user between packages.

## Cycle identity

| Field | Value |
|---|---|
| Mission | **`CRI-ENTERPRISE-TRANSFORM-05`** |
| Tracker | **CRCR-233** |
| Baseline SHA | **`5f2c7d44a6d8fde143234377c7b29b22adf30459`** (#204 CBOM-EX-046 attested) |
| Branch | **`cursor/cri-enterprise-transform-05`** (one branch for entire mission) |
| Prior | TRANSFORM-04 #202 · Exit5 ops-gap/recovery #203 · CBOM-EX-046 #204 |
| Mode | Maximum authorized autonomy; blocker-resilient; pack **all** remediable authorized work |

## Hard invariants (non-negotiable)

- Met seals (`claimsExit5Met` / `claimsExit6Met` / `claimsAllSixExitsMet`) remain **hard-false**
- SoftHSM ≠ hardware **KEEP**
- invent **CLOSED** · JWKS Phase 3 **STOPPED**
- EXTERNAL_HOLDs preserved (no fake APPROVED)
- No production mutate without authorization · Rank 11 FORBIDDEN
- No SSO/K8s/dashboard/microservice theater as “enterprise”
- CycloneDX is interchange, **not** the internal domain model
- Never claim six maturity exits from green CI alone
- Implementer **never self-merges**; Gate E ops **BLOCKED_OPERATIONAL** until CRCR-201 remint
- **Do not open a PR until all feasible authorized work on the branch is done**

## Roles

1. **Director** — Phase 0–1 + plan + allowlist + blockers; **no product code**; IDLE after handoff  
2. **Transform** — entire implementation on one branch; open **one** PR only when mission complete  
3. **IR / QA / RA** — only after final PR tip frozen  

## Deliverables (store)

| Doc | Path |
|---|---|
| Override | [TRANSFORM-05-ONE-PR-OVERRIDE.md](./TRANSFORM-05-ONE-PR-OVERRIDE.md) |
| Baseline | [baseline.md](./baseline.md) |
| Maturity audit | [capability-maturity-audit.md](./capability-maturity-audit.md) |
| Plan + allowlist | [transform-plan.md](./transform-plan.md) |
| Blockers | [blocker-register.md](./blocker-register.md) |
| Exit assessment | [enterprise-readiness-assessment.md](./enterprise-readiness-assessment.md) |
