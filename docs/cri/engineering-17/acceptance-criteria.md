# ENG-17 Acceptance Criteria

| Field | Value |
|---|---|
| Pack | CRI-ENGINEERING-17 |
| Assessment status | **`CRI_CONTROLLED_PILOT_OPERATIONAL_ACCEPTANCE_ASSESSMENT_COMPLETE`** |
| Assessment verdict | **`CRI_CONTROLLED_PILOT_CONDITIONAL_ACCEPT_WITH_LIMITATIONS`** |
| Machine module | `cri/controlled-pilot-acceptance.ts` · `cri/eng17-ir-limitations.ts` |
| Evidence JSON | `docs/evidence/cri/controlled-pilot-acceptance.json` (assessment) · `docs/evidence/cri/eng17-ir-limitations.json` (L-IR17) |
| Tests | `tests/unit/cri/eng17-controlled-pilot-acceptance.test.ts` · `tests/unit/cri/eng17-ir-limitations.test.ts` |
| IR limitations honesty | **`CRI_ENG17_IR_LIMITATIONS_HONESTY_COMPLETE`** / **`CRI_ENG17_IR_LIMITATIONS_RETAINED`** |

## Human criteria

| # | Criterion | Evidence |
|---|---|---|
| H1 | Explicit authorization existed for this assessment (not inferred from ENG-16 alone) | Coordinator per-slice grant; roadmap auth register updated |
| H2 | ENG-16 verdict preserved as `VERIFIED_WITH_LIMITATIONS` with no High/Critical | `docs/cri/engineering-16/independent-review.md` unchanged in substance |
| H3 | Assessment issues CONDITIONAL ACCEPT with limitations — not enterprise ready | `operational-acceptance-assessment.md` |
| H4 | Ownership + cadence documented before pilot | `ownership-and-cadence.md` |
| H5 | Low residuals dispositioned without unauthorized product expansion | Assessment §5 |
| H6 | ASSURANCE-BOUNDARY and historical verdicts not weakened | Paths unchanged / not rewritten |
| H7 | Ungated tracks remain unauthorized (Phase 3, CRI-03…05, ingest, BENCH-03/04, CRI-00) | Assessment §7 + roadmap |

## Machine criteria (locked by tests)

| # | Criterion |
|---|---|
| M1 | Status constant equals `CRI_CONTROLLED_PILOT_OPERATIONAL_ACCEPTANCE_ASSESSMENT_COMPLETE` |
| M2 | Verdict constant equals `CRI_CONTROLLED_PILOT_CONDITIONAL_ACCEPT_WITH_LIMITATIONS` |
| M3 | Capability tip pin equals `944612e66ba69ae9fc86ec8150266f7699b35a7b` |
| M4 | Schema pin equals `cri-srm-1.6.0` (no bump in this slice) |
| M5 | Evidence JSON matches module exports (digest-stable fields) |
| M6 | Pack markdown files exist and contain required status/verdict strings |
| M7 | ENG-16 independent review still records `VERIFIED_WITH_LIMITATIONS` |
| M8 | ASSURANCE-BOUNDARY disclaimer file still present with non-certification language |
| M9 | Forbidden claim strings absent from ENG-17 pack (Phase-3-authorized token, unqualified enterprise-ready claim, continuous-ingestion-is-ready) |
| M10 | ENG-15 ops status constant remains the implementation status (not overwritten by ENG-17) |
| M11 | L-IR17-01: ownership §5 checklist rows remain `☐`; no invented owner names |
| M12 | L-IR17-02: lock class `STRING_DIGEST_PACK_LOCK_NOT_OPS_REPROBE`; ENG-17 assessment digest frozen |
| M13 | L-IR17-03: L-OPS-01…03 / L-MUT-01/02 retained under pilot constraints; productRemediationCount = 0 |

## Verify

```bash
npm run test:cri -- tests/unit/cri/eng17-controlled-pilot-acceptance.test.ts
npm run test:cri -- tests/unit/cri/eng17-ir-limitations.test.ts
# or full CRI suite:
npm run test:cri
```
