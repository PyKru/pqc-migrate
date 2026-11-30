# CVR-01 Case State Machine (Phase 1)

**Implementation:** `cvr/state-machine.ts`  
**Enforcement:** `CvrCaseService.transition` → `assertTransition` (throws `INVALID_TRANSITION`)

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

`RESOLVED` is reachable **only** from `VALIDATION_PENDING`.

---

## Approval supersession

`supersedePlan` creates a new plan version and sets the previous plan’s `approvalStatus` to `invalidated` when it was `approved`. Stale approvals cannot authorize new operations bound to the old plan version (operation binding checks plan + recommendation membership).

---

## History

Every transition appends a hash-chained `DecisionHistoryEntry`. Prior decisions are never erased. Corruption of history digests fails store load (`CORRUPT_STORE`).
