# CRI-COLLECT-05 — Phase A baseline (CBOM aggregation inventory)

| Field | Value |
|---|---|
| Task | CRI-COLLECT-05 / CRCR-71 |
| Tip SHA | `6bb22eafd0a537429f4f763e13d087411e44833f` (`origin/main`, verified COLLECT-04A product tip) |
| Nature | Engineering-only — multi-observation CBOM aggregation + evidence preservation |
| Defect under repair | COLLECT-01 **CL-06** / COLLECT-02 **K2-06** (first-bridged-evidence-row `break`) |

## Inventory (product tip)

| Area | Path / SoT | Notes |
|---|---|---|
| CBOM bridge (SoT) | `capabilities/discovery/cbom-bridge.ts` | Leaf extract B42; emits CycloneDX 1.6 cryptographic-asset components |
| Compatibility re-export | `discovery/cbom-bridge.ts` | Re-exports SoT only — no new logic |
| CBOM types / validate / schema | `core/interop/cbom/{types,validate,schema-validate,schemas/}` | Pinned CycloneDX **1.6**; ADV-DISC-008 |
| Estate CBOM export (Model A path) | `core/interop/cbom/export.ts` | Separate from discovery inventory bridge; not this mission’s merge target |
| Discovery observation contract | `docs/cri-collect-01/*` (store) · `capabilities/discovery/types.ts` | Model B inventory + `DiscoveryEvidence` / `observationIds` |
| Option A provenance overlays | `capabilities/discovery/{certificates,ssh,k8s-tls,tls-config}-provenance.ts` | Bridged collectors only |
| Dedup / multi-observation merge | `capabilities/discovery/identity.ts` `deduplicateAssets` | Preserves all evidence rows in inventory; CBOM bridge previously under-emitted |
| Conformance harness | `discovery/conformance/` | COLLECT-04/04A — not reopened; reuse as regression surface |
| CLI | `cli/pqc-migrate.ts` `discovery run` (+ `.cbom.json`), `cbom validate --schema` | Preserve-evidence flags added in this mission |

## Model A / Model B boundary (unchanged)

| Model | Home | This mission |
|---|---|---|
| **A** | Estate discovery / infrastructure assessors → `exportCbom` | **Not merged** (ADR 0002) |
| **B** | `runDiscovery` → `DiscoveryRunResult` → `discoveryInventoryToCbom` | Aggregation closed here |

`refuseCrossModelMerge` remains locked. No second inventory SoT.

## Defect snapshot (pre-fix)

In `assetToComponent`, provenance props looped `asset.evidence` and **`break` after the first** row with `sharedProvenance`. Multi-collector / multi-observation assets therefore lost subsequent digests, trust classes, and collection profiles in the BOM. Asset-level `pqcmigrate:confidence` also took `Math.max` across evidence (confidence elevation / metadata collapse).

## Normative contracts reused (not duplicated)

| Doc | Role |
|---|---|
| Store / prior `cri-collect-01` observation + known-limitations | CL-06 definition |
| `docs/cri-collect-02/contract-extension.md` · `known-limitations.md` | K2-06 |
| `docs/cri-collect-03/contract.md` · `known-limitations.md` | K3-07 residual |
| `docs/cri-collect-04{,a}/*` | Conformance / harness — regression only |
| `docs/cbom-interoperability.md` | CycloneDX 1.6 interop principles |
| `shared/domain/evidence/*` | Provenance / trust-class helpers (no silent upgrade) |

Design detail for this mission lives in **[aggregation-contract.md](./aggregation-contract.md)** — this baseline does not duplicate that contract.

## Explicit non-claims / holds

- CRI-00 EXTERNAL_HOLD · Phase 3 · BENCH-03/04 not authorized
- No Model A/B merge · no historical verdict / evidence-meaning rewrite
- No `CONTINUOUS_INGESTION_READY` / certification / SoftHSM-as-hardware
- No live integrations or credentials
- No CycloneDX schema version bump (compatibility preserved on 1.6)
- Docs PR #58 remains an unmerged docs artifact — **not** product
