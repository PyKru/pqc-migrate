# CRI-ENGINEERING-17

Controlled-pilot / operational acceptance **assessment** using ENG-16 evidence.

| Field | Value |
|---|---|
| Mode | Assessment + acceptance criteria lock — **no** schema bump, continuous ingest, scale, or Phase 3 |
| Capability tip (unchanged) | `944612e` / `cri-srm-1.6.0` |
| ENG-16 verdict (preserved) | `VERIFIED_WITH_LIMITATIONS` |
| Assessment verdict | **`CRI_CONTROLLED_PILOT_CONDITIONAL_ACCEPT_WITH_LIMITATIONS`** |
| Status | **`CRI_CONTROLLED_PILOT_OPERATIONAL_ACCEPTANCE_ASSESSMENT_COMPLETE`** |

## Pack

| Doc | Role |
|---|---|
| [`operational-acceptance-assessment.md`](./operational-acceptance-assessment.md) | Pilot readiness judgment vs ENG-16 evidence |
| [`ownership-and-cadence.md`](./ownership-and-cadence.md) | Named ownership + reconciliation cadence for controlled pilot |
| [`acceptance-criteria.md`](./acceptance-criteria.md) | Human + machine acceptance criteria |

Machine evidence: [`docs/evidence/cri/controlled-pilot-acceptance.json`](../../evidence/cri/controlled-pilot-acceptance.json)  
Module: `cri/controlled-pilot-acceptance.ts` · tests: `tests/unit/cri/eng17-controlled-pilot-acceptance.test.ts`

**Not issued:** independent PASS on this pack · unqualified enterprise readiness · continuous ingestion readiness · Phase 3 / CRI-00 / BENCH-03/04 authorization.
