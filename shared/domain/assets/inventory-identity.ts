/**
 * Dual-inventory identity labels (CRI-TRANSFORM-01-B04).
 *
 * Names Model A vs Model B sources of truth without merging types.
 * See `docs/adr/0002-dual-inventory-sot.md`. Cross-model id equality is
 * explicitly not asserted.
 */

export const CRI_INVENTORY_IDENTITY_SCHEMA_VERSION =
  "cri-inventory-identity-1.0.0" as const;

export const INVENTORY_MODEL_A = "model_a_pqm_estate" as const;
export const INVENTORY_MODEL_B = "model_b_collector_cbom" as const;

export type InventoryModel =
  | typeof INVENTORY_MODEL_A
  | typeof INVENTORY_MODEL_B;

export const INVENTORY_SOT_MODEL_A = "migration/discovery/types.ts" as const;
export const INVENTORY_SOT_MODEL_B = "discovery/types.ts" as const;

export type InventorySotPath =
  | typeof INVENTORY_SOT_MODEL_A
  | typeof INVENTORY_SOT_MODEL_B;

/** Opaque id scoped to a single inventory model — never cross-model primary key. */
export interface InventoryAssetRef {
  schemaVersion: typeof CRI_INVENTORY_IDENTITY_SCHEMA_VERSION;
  model: InventoryModel;
  sotPath: InventorySotPath;
  assetId: string;
  /**
   * Always `not_asserted` until an authorized reconciliation / unification
   * grant amends ADR 0002. Do not flip this in product code casually.
   */
  crossModelEquivalence: "not_asserted";
}

function requireAssetId(assetId: string): string {
  const id = assetId.trim();
  if (!id) throw new Error("InventoryAssetRef.assetId is required");
  return id;
}

export function createModelAAssetRef(assetId: string): InventoryAssetRef {
  return {
    schemaVersion: CRI_INVENTORY_IDENTITY_SCHEMA_VERSION,
    model: INVENTORY_MODEL_A,
    sotPath: INVENTORY_SOT_MODEL_A,
    assetId: requireAssetId(assetId),
    crossModelEquivalence: "not_asserted",
  };
}

export function createModelBAssetRef(assetId: string): InventoryAssetRef {
  return {
    schemaVersion: CRI_INVENTORY_IDENTITY_SCHEMA_VERSION,
    model: INVENTORY_MODEL_B,
    sotPath: INVENTORY_SOT_MODEL_B,
    assetId: requireAssetId(assetId),
    crossModelEquivalence: "not_asserted",
  };
}

export function isSameInventoryModel(
  a: InventoryAssetRef,
  b: InventoryAssetRef,
): boolean {
  return a.model === b.model && a.sotPath === b.sotPath;
}

/**
 * Same-model id equality only. Cross-model comparison always returns false
 * even when string ids match.
 */
export function inventoryAssetIdsEqual(
  a: InventoryAssetRef,
  b: InventoryAssetRef,
): boolean {
  if (!isSameInventoryModel(a, b)) return false;
  return a.assetId === b.assetId;
}

/**
 * Hard refuse silent dual-inventory merge / equivalence claims.
 * Unification requires ADR 0002 amendment + explicit grant.
 */
export function refuseCrossModelMerge(
  a: InventoryAssetRef,
  b: InventoryAssetRef,
  reason = "dual-inventory merge is not authorized (ADR 0002)",
): never {
  if (isSameInventoryModel(a, b)) {
    throw new Error(
      "refuseCrossModelMerge called for same-model refs; use inventoryAssetIdsEqual",
    );
  }
  throw new Error(
    `${reason}: ${a.model}:${a.assetId} vs ${b.model}:${b.assetId}`,
  );
}
