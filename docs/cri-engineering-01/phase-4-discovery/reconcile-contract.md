---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-DISCOVERY-02 — Reconcile contract (without merge)

Normative companion to ADR 0002 amendment. Implemented in `shared/domain/assets/inventory-reconciliation.ts`.

## Inputs

Duck-typed projections (no import of estate/CBOM SoT types into the shared contract):

| Side | Fields |
|---|---|
| Model A | `id`, `sourcePath`, `algorithm`, optional `assetType`, `confidence` |
| Model B | `assetId`, optional `sourceLocation`, `algorithm`, `assetType`, `observationKind` |

## Output — `InventoryReconcileReport`

| Field | Rule |
|---|---|
| `mergesDualInventory` | Always `false` |
| `assets` | **Forbidden** — no merged SoT field |
| `correspondences[]` | Optional candidate / rejected / insufficient links |
| `crossModelEquivalence` | Always `"not_asserted"` per correspondence |
| `confirmationStatus` | Always `"not_confirmed"` (discovered ≠ confirmed) |
| `onlyInModelA` / `onlyInModelB` | `peerPresence: "unobserved_in_peer_scan"`, `deletionAsserted: false` |
| `inputDigest` | SHA-256 of canonical sorted projections (determinism) |
| `conflicts[]` | same-string-id, heuristic algorithm mismatch, merge-refused evidence |

## Matching honesty

1. Location-hint overlap (normalized path / basename) may create a correspondence.
2. Algorithm-hint match → `strength: "candidate"`; mismatch → `rejected` + conflict.
3. Same-string ids across models → `rejected` + conflict; `inventoryAssetIdsEqual` stays false; `refuseCrossModelMerge` still throws.
4. Model A `confidence: "confirmed"` and Model B `observationKind` **never** upgrade `confirmationStatus`.

## Non-goals

Type unification · asserted equivalence · deleting peer-unobserved rows · replacing INV-CUST · changing collector or estate scan outputs into a merged type.
