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
| [`ir-limitations-honesty.md`](./ir-limitations-honesty.md) | L-IR17-01…03 honesty lock (blank sponsor checkboxes · string locks ≠ ops re-probe · ENG-16 Low residuals retained) |
| [`independent-review.md`](./independent-review.md) | Tip disposition for store ENG17-IR **`PASS_WITH_LIMITATIONS`** (additive; does not rewrite assessment digest) |

Machine evidence: [`docs/evidence/cri/controlled-pilot-acceptance.json`](../../evidence/cri/controlled-pilot-acceptance.json) (assessment; digest frozen)  
IR limitations evidence: [`docs/evidence/cri/eng17-ir-limitations.json`](../../evidence/cri/eng17-ir-limitations.json)  
Modules: `cri/controlled-pilot-acceptance.ts`, `cri/eng17-ir-limitations.ts` · tests: `eng17-controlled-pilot-acceptance.test.ts`, `eng17-ir-limitations.test.ts`

**Honesty status (L-IR17):** **`CRI_ENG17_IR_LIMITATIONS_HONESTY_COMPLETE`** / limitations **`CRI_ENG17_IR_LIMITATIONS_RETAINED`** — not product remediation.

**Independent review disposition:** **`PASS_WITH_LIMITATIONS`** (store ENG17-IR; tip record [`independent-review.md`](./independent-review.md)). Tip honesty land implementer: **NOT APPROVED** (SoD; not self-approved).

**Not issued:** unqualified independent PASS on this pack · unqualified enterprise readiness · continuous ingestion readiness · Phase 3 / CRI-00 / BENCH-03/04 authorization · invented sponsor owners · A1 / hybrid / agility complete.
