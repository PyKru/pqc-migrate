/**
 * CRI-PQM capability package boundary (CRI-TRANSFORM-01-B14 / TX-P5-PQM first slice).
 *
 * Parallel to RI/Discovery façades: package boundary + curated façade only.
 * Implementation SoT remains under `migration/` (no mass moves).
 *
 * Normative separations for this slice:
 * - **Planning ≠ execution**
 * - **Execution ≠ production cutover**
 * - Façade never authorizes production cryptographic migration or automatic
 *   key rotation (product holds unchanged).
 */

export const CRI_TRANSFORM_PQM_EXTRACTION_SLICE = "CRI-TRANSFORM-01-B14" as const;

export const CRI_PQM_CAPABILITY_ID = "CRI-PQM" as const;

export const CRI_PQM_EXTRACTION = {
  slice: CRI_TRANSFORM_PQM_EXTRACTION_SLICE,
  ledgerTask: "TX-P5-PQM",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  /** Existing monolithic home — remains SoT this batch. */
  sourcePackage: "migration",
  /** Extraction home for the capability façade. */
  targetPackage: "capabilities/pqc_migration",
  status: "BOUNDARY_FACADE" as const,
  movesPerformed: false,
  mergesDualInventory: false,
  /** Planning outputs are not execution jobs. */
  planningImpliesExecution: false,
  /** Lab/demo execution paths are not production cutover. */
  executionImpliesCutover: false,
  /** Façade never grants production migrate / auto key rotation. */
  authorizesProductionMigration: false,
} as const;

export type CriPqmExtractionStatus = typeof CRI_PQM_EXTRACTION.status;

/** Hard-false helpers for cross-capability consumers. */
export function planningImpliesExecution(
  _extraction: typeof CRI_PQM_EXTRACTION = CRI_PQM_EXTRACTION,
): false {
  return false;
}

export function executionImpliesCutover(
  _extraction: typeof CRI_PQM_EXTRACTION = CRI_PQM_EXTRACTION,
): false {
  return false;
}

export function pqmFacadeAuthorizesProductionMigration(
  _extraction: typeof CRI_PQM_EXTRACTION = CRI_PQM_EXTRACTION,
): false {
  return false;
}
