# ADR 0002 — Dual inventory source-of-truth (interim)

## Status

Accepted (interim) — CRI-TRANSFORM-01-B04  
Unification / type merge: **Not authorized** until an explicit grant updates this ADR.

## Context

The repository currently has two inventory representations:

| Model | Path | Primary consumers |
|---|---|---|
| **Model A** (PQM / estate) | `migration/discovery/types.ts` (`DiscoveredDependency`, `DiscoveryReport`) | CRI-PQM assessment, planning, reporting |
| **Model B** (collector / CBOM) | `discovery/types.ts` (`CryptographicAsset`, `DiscoveryRunResult`) | CRI-Discovery collectors, intelligence exposure, CBOM |

CRI-TRANSFORM-01 Phase 2 wants shared asset identity, but a silent merge would:

- Collapse distinct confidence / observation semantics
- Risk rewriting historical inventory evidence interpretation
- Create a third competing type without ownership clarity

## Decision

1. **Keep dual SoTs** for Model A and Model B until a dedicated unification grant.
2. Publish machine-checkable **inventory identity labels** under `shared/domain/assets/` that name the model + SoT path + opaque id, with `crossModelEquivalence: "not_asserted"`.
3. **Do not** introduce a third inventory schema, and **do not** treat Model A ids as equal to Model B ids.
4. Future unification must amend this ADR with: mapping rules, migration of stored evidence, compatibility tests for old/new shapes, and an explicit authorization record.

## Consequences

- Positive: shared code can pass inventory pointers without inventing a merged type; honesty about duality is enforceable in tests.
- Trade-off: callers must branch on `model` / `sotPath`; cross-capability joins stay explicit and deferred.
- Related ledger: `TX-P0-003`, `TX-DEP-004`, `TX-B04-001`.

## Amendment — CRI-DISCOVERY-02 (reconcile without merge)

Status: **Accepted** as an additive honesty contract under this ADR. **Does not** authorize type unification or flipping `crossModelEquivalence` away from `"not_asserted"`.

1. Shared reconcile lives at `shared/domain/assets/inventory-reconciliation.ts`.
2. Inputs are **projections** (opaque ids + heuristic location/algorithm hints) — not a merged schema.
3. Output is an `InventoryReconcileReport`: correspondences + peer-presence rows. It **must** set `mergesDualInventory: false` and **must not** carry a merged `assets[]` SoT.
4. Every correspondence keeps `crossModelEquivalence: "not_asserted"` and `confirmationStatus: "not_confirmed"` (discovered ≠ confirmed; INV-CUST / exposure remain Model B CONFIRMED gates).
5. Peer absence is encoded only as `peerPresence: "unobserved_in_peer_scan"` with `deletionAsserted: false` (**absence ≠ deletion**).
6. Same-string ids across models remain unequal (`inventoryAssetIdsEqual` false); `refuseCrossModelMerge` still throws.
7. Unification (asserted equivalence / single SoT) still requires a further ADR amendment + explicit grant.

## Amendment — CRI-DISCOVERY-PLAN-GOLDEN-PATH-01 (planning projection without merge)

Status: **Accepted** as an additive honesty contract under this ADR. **Does not** authorize type unification or flipping `crossModelEquivalence` away from `"not_asserted"`.

1. Shared planning projection lives at `shared/domain/assets/discovery-planning-projection.ts`.
2. Typed bridge: `capabilities/discovery/discovery-plan-bridge.ts` (`assessAndPlanFromDiscoveryInventory`).
3. Output is a **planning-only** Model A-shaped `DiscoveryReport` view for `assessDiscovery` / `planFromAssessment`. It **must** set `mergesDualInventory: false`, `planningProjectionOnly: true`, and `promotesToConfirmed: false`.
4. Opaque string correlation (`dependency.id` ↔ Model B `assetId` ↔ CBOM `pqcmigrate:discovery:${assetId}`) is allowed for plan-node joining; `inventoryAssetIdsEqual` across models remains **false**; `refuseCrossModelMerge` still throws.
5. Model B observation kinds / ASSERTED_UNVERIFIED / quarantined labels must not be promoted to Model A `confidence: "confirmed"` or exposure CONFIRMED.
6. Ambiguous conflicts and missing identity **fail closed** (unresolved rows), not silent asset merge.
7. Unification (asserted equivalence / single SoT) still requires a further ADR amendment + explicit grant.

## Amendment — CRI-DISCOVERY-RI-BINDING-01 (RI match projection without merge)

Status: **Accepted** as an additive honesty contract under this ADR. **Does not** authorize type unification or flipping `crossModelEquivalence` away from `"not_asserted"`.

1. Shared RI projection lives at `shared/domain/assets/discovery-ri-projection.ts`.
2. Typed bridge: `capabilities/discovery/discovery-ri-bridge.ts` (`bindDiscoveryInventoryToRiApplicability`).
3. Output is a **matching-only** `AssetMatchInput`-shaped view for local RI applicability. It **must** set `mergesDualInventory: false`, `promotesToConfirmed: false`, `readinessClaim: null`, and `continuousIngestionReady: false`.
4. Opaque string correlation (`AssetMatchInput.assetId` ↔ Model B `assetId` ↔ planning `dependency.id` ↔ CBOM `pqcmigrate:discovery:${assetId}`) is allowed; `inventoryAssetIdsEqual` across models remains **false**; `refuseCrossModelMerge` still throws.
5. Optional Risk feed requires operator token `authorizeRiskAnnotationFeed: "YES"` and attaches display annotations — never invents org CONFIRMED, vulnerability declarations, or `CONTINUOUS_INGESTION_READY`.
6. Family-only / ambiguous parameter rows fail closed (no silent parameter-specific APPLICABLE).
7. Unification (asserted equivalence / single SoT) still requires a further ADR amendment + explicit grant.

## Amendment — CRI-ENTERPRISE-TRANSFORM-01 (RI lab priority ranking without merge)

Status: **Accepted** as an additive honesty contract under this ADR. **Does not** authorize type unification, org criticality maps (R4), durable Model B store (R3), or flipping `crossModelEquivalence` away from `"not_asserted"`.

1. When `authorizeRiskAnnotationFeed: "YES"`, the RI bridge may apply **deterministic lab priority ranking deltas** from applicability `matchQuality` (`EXACT` / `PARTIAL_PARAMS` only; family-only / unknown → delta 0 fail-closed).
2. Ranking deltas adjust `AssetRisk.score` / `recommendedSequence` for migration **planning priority** only. They **must** set `promotesToConfirmed: false` and `vulnerabilityDeclared: false`.
3. Ranking deltas are **not** classical-break evidence, actuarial risk, org CONFIRMED exposure, or `CONTINUOUS_INGESTION_READY`.
4. Without the exact operator token, scores and sequences remain unchanged (no silent ranking feed).
5. ADR 0002 dual-inventory non-merge and opaque-id correlation rules are unchanged.
