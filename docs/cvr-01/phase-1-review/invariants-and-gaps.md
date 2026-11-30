# Phase 1 invariants and known gaps

**Historical self-assessment** against `85eb1cf` (pre-remediation).  
**Remediation status:** see [../phase-1-remediation-report.md](../phase-1-remediation-report.md) — `PHASE_1_REMEDIATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`.

This file is retained as the reviewer’s original gap inventory. Do not treat the open items below as current implementation truth.

---

## Remediation mapping

| Pre-remediation gap | Remediation |
|---|---|
| Failed/missing validation → RESOLVED | `assertStatePrerequisites` + store invariants |
| Direct `store.save` forge | `assertAggregateInvariants` on every save/load |
| Residual closure without approval recheck | `acceptResidualRisk` + approved-plan check |
| Weaker FS than P0.1 | Reuse assurance `paths.ts` + `lock.ts` |
| Revision without cross-process lock | `acquireStoreLock` + CAS |
| Exposure scope ≠ claim | Scope.claimId must match exposure.claimId |
| Supersession cycles | `assertNoSupersessionCycles` |
| History lacks caseId/sequence in digest | Bound into preimage |
| Incomplete transition matrix tests | CVR-P1-14 |
| Hash-chain independent trust anchor | **Accepted limitation** — documented, not claimed closed |

---

## Original inventory (pre-remediation)

The sections that followed in the `85eb1cf` self-assessment described open gaps. They are archived conceptually above; operational detail now lives in the remediation report and adversarial suite `tests/unit/cvr/phase1-adversarial-remediation.test.ts`.
