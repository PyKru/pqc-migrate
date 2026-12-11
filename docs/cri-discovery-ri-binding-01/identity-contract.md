# Identity & honesty contract — CRI-DISCOVERY-RI-BINDING-01

## Correlation

| Surface | Id field | Rule |
|---|---|---|
| Model B inventory | `assetId` | Opaque stable id from discovery |
| RI match input | `AssetMatchInput.assetId` | **Same string** as Model B |
| Planning / assess | `dependencyId` | Same string via R1 projection |
| CBOM | `bom-ref` = `pqcmigrate:discovery:${assetId}` | Suffix equals assetId |

Cross-model `inventoryAssetIdsEqual(ModelA, ModelB)` remains **false** even when strings match. `refuseCrossModelMerge` still throws.

## Fail-closed

- Missing `assetId` → unresolved (not projected)
- Ambiguous parameter hints (e.g. both ML-KEM-512 and ML-KEM-768) → unresolved
- Conflicting observations (when fail-closed) → unresolved
- Family-only ML-KEM (no parameter set) → projected without `parameterSetId` → applicability must not yield silent `APPLICABLE`

## Risk feed gate

- Annotations attach only when `authorizeRiskAnnotationFeed === "YES"`
- Annotations are rationale display notes; scores are not rewritten as proven vulns
- `promotesToConfirmed: false` on every annotation and binding result
- Source trust remains `QUARANTINED` for lab fixtures unless independently elevated elsewhere

## Forbidden tokens on this path

- `CONTINUOUS_INGESTION_READY`
- Org `CONFIRMED` / CRI-00 owner invent
- Remote adapter enablement
- Model A/B merge
