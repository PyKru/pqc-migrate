/**
 * CRI-PQM dual-inventory identity labels (Model A home) — SoT after
 * CRI-TRANSFORM-01-B48 leaf extract (TX-P5-PQM sixth reversible leaf).
 *
 * Extracted from `migration/discovery/inventory-identity.ts` (compatibility
 * re-export retained at old path). Labels only — does **not** merge Model B
 * collector types (ADR 0002). Model B helpers are re-exported solely so
 * refuseCrossModelMerge can compare across façades. Holds unchanged.
 */

export {
  CRI_INVENTORY_IDENTITY_SCHEMA_VERSION,
  INVENTORY_MODEL_A,
  INVENTORY_SOT_MODEL_A,
  createModelAAssetRef,
  inventoryAssetIdsEqual,
  isSameInventoryModel,
  refuseCrossModelMerge,
} from "../../shared/domain/assets/inventory-identity";

export type {
  InventoryAssetRef,
  InventoryModel,
  InventorySotPath,
} from "../../shared/domain/assets/inventory-identity";

export {
  createModelBAssetRef,
  INVENTORY_MODEL_B,
  INVENTORY_SOT_MODEL_B,
} from "../../shared/domain/assets/inventory-identity";

/** CRI-DISCOVERY-02 — reconcile-without-merge (ADR 0002 amendment). */
export {
  CRI_INVENTORY_RECONCILE_SCHEMA_VERSION,
  CRI_INVENTORY_RECONCILER_VERSION,
  reconcileDualInventories,
  assertReconcileHonesty,
} from "../../shared/domain/assets/inventory-reconciliation";
export type {
  ModelAReconcileInput,
  ModelBReconcileInput,
  InventoryReconcileReport,
  CrossModelCorrespondence,
  InventoryPresenceRow,
} from "../../shared/domain/assets/inventory-reconciliation";
