# CVR-01 Case State Machine (Phase 1)

**Implementation:** `cvr/state-machine.ts` + `cvr/invariants.ts`  
**Enforcement:**
- `CvrCaseService.transition` → `assertTransition` (structural edge) then `assertStatePrerequisites` (semantic gate)
- `CvrCaseStore.save` → `assertAggregateInvariants` (defense in depth; direct persistence cannot forge terminal states)

A permitted edge is **not** sufficient. Terminal states require proof that prerequisites still hold.

---

## States

| State | Meaning |
|---|---|
| `INGESTED` | Case created; disclosure(s) may be attached |
| `UNDER_ASSESSMENT` | Claims / research assessment in progress |
| `AWAITING_EXPERT_REVIEW` | Human cryptographic review required |
| `EXPOSURE_ASSESSED` | Exposure records present (computed in later phases) |
| `PLAN_READY` | Response plan drafted |
| `AWAITING_APPROVAL` | Plan awaiting explicit approval |
| `APPROVED` | Plan approved for this exact version |
| `IN_PROGRESS` | Authorized operations underway (Phase 4+) |
| `VALIDATION_PENDING` | Awaiting independent runtime validation |
| `PARTIALLY_RESOLVED` | Some assets migrated / residual remains |
| `RESOLVED` | Validation supports closure without residual |
| `CLOSED_WITH_RESIDUAL_RISK` | Closed with documented residual |
| `REASSESSMENT_REQUIRED` | New evidence / correction reopens assessment |

---

## Allowed transitions

```
INGESTED → UNDER_ASSESSMENT | AWAITING_EXPERT_REVIEW
UNDER_ASSESSMENT → AWAITING_EXPERT_REVIEW | EXPOSURE_ASSESSED | REASSESSMENT_REQUIRED
AWAITING_EXPERT_REVIEW → UNDER_ASSESSMENT | EXPOSURE_ASSESSED | REASSESSMENT_REQUIRED
EXPOSURE_ASSESSED → PLAN_READY | AWAITING_EXPERT_REVIEW | REASSESSMENT_REQUIRED
PLAN_READY → AWAITING_APPROVAL | REASSESSMENT_REQUIRED
AWAITING_APPROVAL → APPROVED | PLAN_READY | REASSESSMENT_REQUIRED
APPROVED → IN_PROGRESS | AWAITING_APPROVAL | REASSESSMENT_REQUIRED
IN_PROGRESS → VALIDATION_PENDING | PARTIALLY_RESOLVED | REASSESSMENT_REQUIRED
VALIDATION_PENDING → PARTIALLY_RESOLVED | RESOLVED | CLOSED_WITH_RESIDUAL_RISK | IN_PROGRESS | REASSESSMENT_REQUIRED
PARTIALLY_RESOLVED → IN_PROGRESS | VALIDATION_PENDING | CLOSED_WITH_RESIDUAL_RISK | REASSESSMENT_REQUIRED
RESOLVED → REASSESSMENT_REQUIRED
CLOSED_WITH_RESIDUAL_RISK → REASSESSMENT_REQUIRED
REASSESSMENT_REQUIRED → UNDER_ASSESSMENT | AWAITING_EXPERT_REVIEW | EXPOSURE_ASSESSED
```

### Explicit invalid examples

| From | To | Why rejected |
|---|---|---|
| `INGESTED` | `RESOLVED` | No assessment / validation |
| `PLAN_READY` | `RESOLVED` | Plan ≠ migration success |
| `IN_PROGRESS` | `RESOLVED` | Command success ≠ validated |
| `APPROVED` | `RESOLVED` | Approval ≠ completion |

`RESOLVED` is structurally reachable **only** from `VALIDATION_PENDING`, and only when semantic prerequisites pass.

---

## Semantic prerequisites (remediation)

| Target state | Required proof |
|---|---|
| `RESOLVED` | ≥1 case-bound operation; **every** operation’s latest `ValidationResult` has `outcome=passed` (`not_run` / missing / failed / inconclusive block) |
| `CLOSED_WITH_RESIDUAL_RISK` | `residualRiskAcceptance` present with `planVersion` + `approvalBinding`; plan `approved` with matching live `PlanApprovalBinding` (assessment version IDs) |

History must begin with `case_created` (sequence 1, `payload.caseId` bound). `store.save` requires `expectedRevision` CAS under the store lock.

Failed or missing validation → `RESOLVED` is rejected even when the structural edge exists. Direct `store.save` of a forged terminal aggregate is rejected by the same invariant checks.

---

## Approval supersession

`supersedePlan` creates a new plan version and sets the previous plan’s `approvalStatus` to `invalidated` when it was `approved`. Stale approvals cannot authorize residual-risk closure or new operations bound to the old plan version (operation binding checks plan + recommendation membership). Explicit `acceptResidualRisk` is required before `CLOSED_WITH_RESIDUAL_RISK`.

---

## History

Every transition appends a hash-chained `DecisionHistoryEntry` with monotonic `sequence` and `caseId` bound into `entryDigest`. Prior decisions are never erased. Corruption, reorder, duplication, or cross-case substitution of history fails store load (`CORRUPT_STORE`). The chain is tamper-evident **within the store trust boundary** — not an independent trust anchor against full-store rewrite.
