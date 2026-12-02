# CRI-03 — Cryptographic Diversity Intelligence

| Field | Value |
|---|---|
| Capability | **`CRYPTO-DIVERSITY-INTEL`** |
| Authorization | **`CRI_03_AUTHORIZED`** (ENG-ORCH-01 explicit grant `CRI-03`) |
| Implementation | **`CRI_03_EPIC_SLICE_IMPLEMENTED_READY_FOR_INDEPENDENT_VERIFICATION`** |
| Schema | **`cri-srm-1.6.0`** (no bump) |
| Modules | `cri/diversity-analysis.ts`, `cri/cri-03-authorization.ts` |
| Evidence | [`docs/evidence/cri/cri-03-diversity.json`](../../evidence/cri/cri-03-diversity.json) |
| Self-check | **NOT APPROVED** — Independent Reviewer required |

## Normative rule

**Different algorithm names ≠ mathematical independence.**

ML-KEM and ML-DSA are differently named; both can still concentrate on Module-LWE / lattice foundations. CRI-03 surfaces that concentration with evidence.

## Honesty retained

| Item | State |
|---|---|
| A1 cryptographic custody | **`ADVANCED_NOT_COMPLETE`** (`N_CRCR7_A1_LIVE_BROKER_VERIFY_ADVANCED_NOT_COMPLETE`) — **not** complete |
| CRI-00 | **`EXTERNAL_HOLD`** / incomplete; owners `OWNER_UNKNOWN`; `ACCEPTED_RISK=0` |
| CRI-04 / CRI-05 | **Not authorized** in this slice |
| Self-approval | **Forbidden** |

## Pack contents

| Doc | Role |
|---|---|
| [`authorization-record.md`](./authorization-record.md) | Grant + boundaries |
| [`architecture.md`](./architecture.md) | Dependency graph + concentration model |
| [`implementation-report.md`](./implementation-report.md) | What shipped |
| [`limitations.md`](./limitations.md) | Retained gaps |
| [`independent-review-handoff.md`](./independent-review-handoff.md) | IR checklist |

## Quick commands

```bash
npm run test:cri-03
npm run demo:cri:diversity
```
