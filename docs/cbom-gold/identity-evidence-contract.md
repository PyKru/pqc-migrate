# CBOM gold — identity & evidence coverage contract (CBOM-EX-016)

| Field | Value |
|---|---|
| Cycle | **CBOM-EX-016** |
| Role | Normative scoring rules for gold baseline — identity + evidence axes |
| Domain SoT | Model B inventory (`capabilities/discovery/types.ts`) — **not** CycloneDX |
| Wire | `core/interop/cbom` interop only |

## Scoreable axes (today)

| Axis | Rule | Living lock |
|---|---|---|
| Asset bom-ref | Discovery wire uses `pqcmigrate:discovery:{assetId}` | Bridge + BENCH-04 bom-ref round-trip |
| Observation ≠ asset | Observation ids must not collapse into asset identity | COLLECT-05 contract §1; E2E-EXP-02 service≠cert |
| Evidence slots | When COLLECT-05 emission is present: indexed `pqcmigrate:evidence.{i}.*`, `confidencePolicy=per-evidence-only`, no asset-level max confidence | Aggregation contract; gold does **not** invent slots on older fixtures |
| Multi-slot synthetic | Labeled fixture `collect05-multi-slot-v1` locks `evidenceCount=2` + `evidence.0`/`evidence.1` | Property-bag gold EX-016 |
| Wire→DTO accept/reject | Fixture expectations bijection with `docs/bench-04/fixture-manifest.json` | `baseline.json` + `assertCbomGoldBaselineConsistent` |
| Private keys | Never in CBOM; `pqcmigrate:private-keys-included=false` when emitted | Hold `privateKeysInCbom=false` |

## Honest fixture facts (do not invent)

| Fixture | Evidence reality |
|---|---|
| BENCH-04 synthetics | Structural/semantic interop probes — not multi-collector COLLECT-05 inventories |
| `collect05-multi-slot-v1` | Synthetic Model B inventory with **two** COLLECT-05 evidence rows — labeled gold only |
| `real-discovery-cbom` | Pinned discovery export with asset-level `pqcmigrate:observationKind`; **no** `pqcmigrate:evidence.{i}.*` slots in the pinned bytes — gold must not claim COLLECT-05 completeness for this fixture |

## Explicit non-scores (gaps retained)

- Remaining-collector CBOM property-bag TP/FP/FN gold (**jwks** only — Phase 3 STOPPED; see `property-bag-contract.md`)
- Model B reconstruct from ingest DTO
- Independent tooling live exchange (metric **NE**)
- Tip honesty land (**NOT APPROVED**)
- SoftHSM=hardware / CONTINUOUS_INGESTION_READY / ADR 0002 merge
- COLLECT-05 completeness of living `real-discovery-cbom` (gap retained; synthetic multi-slot does not close it)

## Relationship to CBOM-EX-002

Wire→DTO enrichments (`dependsOnBomRefs`, typed `evidenceSlots`) land on a separate tip. This contract scores identity/evidence **coverage rules** and fixture expectation completeness without depending on those DTO fields.
