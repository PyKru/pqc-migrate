/**
 * Compatibility re-export (CRI-TRANSFORM-01-B48).
 *
 * SoT moved to `capabilities/pqc_migration/inventory-identity.ts`. This path
 * remains for existing importers; do not add new logic here. Model A labels
 * only — no Model B merge (ADR 0002).
 */
export {
  CRI_INVENTORY_IDENTITY_SCHEMA_VERSION,
  INVENTORY_MODEL_A,
  INVENTORY_SOT_MODEL_A,
  createModelAAssetRef,
  inventoryAssetIdsEqual,
  isSameInventoryModel,
  refuseCrossModelMerge,
  createModelBAssetRef,
  INVENTORY_MODEL_B,
  INVENTORY_SOT_MODEL_B,
} from "../../capabilities/pqc_migration/inventory-identity";
export type {
  InventoryAssetRef,
  InventoryModel,
  InventorySotPath,
} from "../../capabilities/pqc_migration/inventory-identity";

/** CRI-DISCOVERY-02 — reconcile-without-merge (compat re-export). */
export {
  CRI_INVENTORY_RECONCILE_SCHEMA_VERSION,
  CRI_INVENTORY_RECONCILER_VERSION,
  reconcileDualInventories,
  assertReconcileHonesty,
} from "../../capabilities/pqc_migration/inventory-identity";
export type {
  ModelAReconcileInput,
  ModelBReconcileInput,
  InventoryReconcileReport,
  CrossModelCorrespondence,
  InventoryPresenceRow,
} from "../../capabilities/pqc_migration/inventory-identity";
