# Identity contract — Discovery → CBOM → Assess → Plan

## Correlation key

| Stage | Identifier |
|---|---|
| Collector observation → inventory | `computeAssetId` / `deduplicateAssets` → `CryptographicAsset.assetId` |
| CBOM component | `bom-ref = pqcmigrate:discovery:${assetId}` |
| Planning projection dependency | `DiscoveredDependency.id = assetId` (opaque string) |
| Assessment asset | `AssetRisk.dependencyId = assetId` |
| Plan node | `MigrationPlan.sequence[].dependencyId = assetId` |

## Determinism

- Equivalent observations sharing durable attributes collapse under one `assetId`.
- Distinct endpoints / fingerprints remain distinct even with similar hostnames.
- Component vs asset: certificate fingerprint identity ≠ TLS service endpoint identity (E2E-EXP-02).
- Repeated discovery of the same fixture estate yields the same sorted `assetId` set.

## Fail-closed rules

| Condition | Behavior |
|---|---|
| Missing `assetId` | Unresolved — not invented |
| Insufficient durable attributes | Unresolved |
| Scalar conflicts (`conflicts[]`) | Unresolved when `failClosedOnConflicts` (default) |
| Ambiguous cross-model match | `crossModelEquivalence: "not_asserted"`; no merge |

## Trust / provenance

- Observation kinds and evidence notes (including ASSERTED_UNVERIFIED) are preserved on projection trust labels.
- Projection **never** emits Model A `confidence: "confirmed"`.
- `promotesToConfirmed: false` hard-lock; CONFIRMED remains INV-CUST / exposure gate on Model B.
- Model A/B refs with the same opaque string remain unequal (`inventoryAssetIdsEqual` false).

## ADR 0002

Planning projection is a **one-way planning view**, not inventory unification. See ADR 0002 amendment *CRI-DISCOVERY-PLAN-GOLDEN-PATH-01*.
