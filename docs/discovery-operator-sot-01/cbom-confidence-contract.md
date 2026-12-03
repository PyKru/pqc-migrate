# CRI-DISCOVERY-OPERATOR-SOT-01 — CBOM confidence contract

Aligns operator docs to the **actual discovery inventory → CBOM path** (COLLECT-05). Does **not** reopen CL-06. Fixes VG-DISC-03 doc lag.

## Actual path (authoritative)

| Step | Module / command |
|---|---|
| Inventory | `runDiscovery` → Model B inventory |
| Bridge | `discoveryInventoryToCbom` · `capabilities/discovery/cbom-bridge.ts` |
| Aggregation | `orderEvidenceRows` + `emitEvidenceProperties` · `capabilities/discovery/cbom-aggregation.ts` |
| Policy constant | `CBOM_CONFIDENCE_POLICY = "per-evidence-only"` |
| Normative detail | [`../cri-collect-05/aggregation-contract.md`](../cri-collect-05/aggregation-contract.md) |
| Operator runbook | [`../cri-collect-05/operator.md`](../cri-collect-05/operator.md) |

Legacy assessment export (`core/interop/cbom/export.ts`) may still emit component-level `pqcmigrate:confidence` for dep/cert/finding mappers. That path is **not** the discovery multi-observation aggregation SoT.

## Orthogonal axes (preserve — never collapse)

| Axis | Meaning on discovery CBOM path | Examples |
|---|---|---|
| **Confidence** | Ordinal evidence-band score per evidence row — not calibrated probability, risk, or urgency | `pqcmigrate:evidence.{i}.confidence`, optional `.confidenceBand`; calibration SoT `capabilities/discovery/confidence.ts` |
| **Completeness** | Whether all inventory evidence rows / slots are present and whether observation coverage is full | `pqcmigrate:evidenceCount`, `pqcmigrate:bridgedEvidenceCount`; collector `CollectorFailure` / empty roots ≠ proof of absence |
| **Integrity** | Cryptographic binding of observed bytes / provenance digests | `contentFingerprint`, `sharedEvidenceDigestSha256`; Secret file bytes ≠ cert DER fingerprint |
| **Status** | Bridging / observation / assessment state — not a confidence max | `bridged=true\|false`, `observationKind`, legacy `pqcmigrate:assessment-status` |
| **Identity** | Stable identifiers for asset, observation, evidence slot, component | `assetId`, `bom-ref`, `observationId`, `collectorId`, evidence index `i` |
| **Assurance** | Custody / certification / org-authoritative claims | `provenanceImpliesCertification=false`; provenance ≠ INV-CUST CONFIRMED; no FIPS/hardware claims |

## Emission rules (discovery path)

| Rule | Contract |
|---|---|
| No asset-level max confidence | Do **not** emit collapsed `pqcmigrate:confidence` from `Math.max` across evidence |
| Policy property | Emit `pqcmigrate:confidencePolicy=per-evidence-only` |
| Per-row confidence | Always emit `pqcmigrate:evidence.{i}.confidence` |
| Conflicting bands | Retain all rows — no winner / elevation |
| Unbridged rows | Still emit slot with `bridged=false` |
| Trust class | Copy verbatim — never upgrade quarantined/unknown |

## Operator reading guide

1. Read `confidencePolicy` first — if `per-evidence-only`, ignore any expectation of a single asset confidence.  
2. Inspect each `evidence.{i}.*` slot for collector, band, digest, and bridged flag.  
3. Do not treat high ordinal confidence as assurance, completeness, or integrity proof.  
4. Do not treat multiple agreeing collectors as trust elevation.

## Non-claims

- Not calibrated probabilities or production accuracy  
- Not INV-CUST CONFIRMED / certification / FIPS  
- Not a reopen of CL-06 or COLLECT-05 product work  
- Not authorization for BENCH-04 tip honesty land  
