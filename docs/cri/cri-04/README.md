# CRI-04 — Hybrid Security Assurance

| Field | Value |
|---|---|
| Capability | **`HYBRID-ASSURANCE`** |
| Authorization | **`CRI_04_AUTHORIZED`** (ENG-ORCH-01 explicit grant `CRI-04`) |
| Implementation | **`CRI_04_EPIC_SLICE_IMPLEMENTED_READY_FOR_INDEPENDENT_VERIFICATION`** (historical machine token) |
| Store IR disposition | **`PASS_WITH_LIMITATIONS`** — tip record [`independent-review.md`](./independent-review.md) |
| Schema | **`cri-srm-1.6.0`** (no bump) |
| Modules | `cri/hybrid-assurance-analysis.ts`, `cri/cri-04-authorization.ts` |
| Evidence | [`docs/evidence/cri/cri-04-hybrid-assurance.json`](../../evidence/cri/cri-04-hybrid-assurance.json) |
| Tip honesty land self-check | **NOT APPROVED** — docs sync only; does not self-approve IR |

## Normative rules

1. **Hybrid classical+PQ labeling ≠ hybrid security assurance** — composition / combiner risk must be evidenced.
2. **Different algorithm names ≠ mathematical independence** — CRI-03 independence fallacy model preserved.

Naive `CONCAT_ONLY`, classical fallback, or same-foundation PQ pairs labeled “hybrid” elevate composition risk; they do **not** prove hybrid safety.

## Honesty retained

| Item | State |
|---|---|
| A1 cryptographic custody | **`ADVANCED_NOT_COMPLETE`** (`N_CRCR7_A1_LIVE_BROKER_VERIFY_ADVANCED_NOT_COMPLETE`) — **not** complete |
| CRI-00 | **`EXTERNAL_HOLD`** / incomplete; owners `OWNER_UNKNOWN`; `ACCEPTED_RISK=0` |
| CRI-03 | Independence fallacy model preserved |
| CRI-05 | **Not authorized** / not started |
| Hybrid assurance complete | **Not claimed** (UNIT/PROTOCOL structuring only) |
| Self-approval | **Forbidden** |

## Pack contents

| Doc | Role |
|---|---|
| [`authorization-record.md`](./authorization-record.md) | Grant + boundaries |
| [`architecture.md`](./architecture.md) | Composition / combiner model |
| [`implementation-report.md`](./implementation-report.md) | What shipped |
| [`limitations.md`](./limitations.md) | Retained gaps |
| [`independent-review-handoff.md`](./independent-review-handoff.md) | Historical IR checklist |
| [`independent-review.md`](./independent-review.md) | Tip disposition (store IR **PASS_WITH_LIMITATIONS**) |

## Quick commands

```bash
npm run test:cri-04
npm run demo:cri:hybrid
```
