# CBOM gold — identity & evidence coverage contract (CBOM-EX-003)

| Field | Value |
|---|---|
| Cycle | **CBOM-EX-003** |
| Role | Normative scoring rules for gold baseline — identity + evidence axes |
| Domain SoT | Model B inventory (`capabilities/discovery/types.ts`) — **not** CycloneDX |
| Wire | `core/interop/cbom` interop only |

## Scoreable axes (today)

| Axis | Rule | Living lock |
|---|---|---|
| Asset bom-ref | Discovery wire uses `pqcmigrate:discovery:{assetId}` | Bridge + BENCH-04 bom-ref round-trip |
| Observation ≠ asset | Observation ids must not collapse into asset identity | COLLECT-05 contract §1; E2E-EXP-02 service≠cert |
| Evidence slots | When COLLECT-05 emission is present: indexed `pqcmigrate:evidence.{i}.*`, `confidencePolicy=per-evidence-only`, no asset-level max confidence | Aggregation contract; gold does **not** invent slots on older fixtures |
| Wire→DTO accept/reject | Fixture expectations bijection with `docs/bench-04/fixture-manifest.json` | `baseline.json` + `assertCbomGoldBaselineConsistent` |
| Private keys | Never in CBOM; `pqcmigrate:private-keys-included=false` when emitted | Hold `privateKeysInCbom=false` |

## Honest fixture facts (do not invent)

| Fixture | Evidence reality |
|---|---|
| BENCH-04 synthetics | Structural/semantic interop probes — not multi-collector COLLECT-05 inventories |
| `real-discovery-cbom` | Pinned discovery export with asset-level `pqcmigrate:observationKind`; **no** `pqcmigrate:evidence.{i}.*` slots in the pinned bytes — gold must not claim COLLECT-05 completeness for this fixture |

## Explicit non-scores (gaps retained)

- Remaining-collector CBOM property-bag TP/FP/FN gold (EX-012 seeds certificates + tls-endpoint + ssh + tls-config + source-code + dependencies + apache-tls + kubernetes-tls; see `property-bag-contract.md`)
- Model B reconstruct from ingest DTO
- Independent tooling live exchange (metric **NE**)
- Tip honesty land (**NOT APPROVED**)
- SoftHSM=hardware / CONTINUOUS_INGESTION_READY / ADR 0002 merge

## Relationship to CBOM-EX-002

Wire→DTO enrichments (`dependsOnBomRefs`, typed `evidenceSlots`) land on a separate tip. This contract scores identity/evidence **coverage rules** and fixture expectation completeness without depending on those DTO fields.
