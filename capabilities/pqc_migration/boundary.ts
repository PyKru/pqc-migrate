/**
 * CRI-PQM capability package boundary (CRI-TRANSFORM-01-B14 / TX-P5-PQM first
 * slice + B43 reversible leaf).
 *
 * B14 established the package boundary + façade. B43+ perform reversible leaf
 * extracts into this package with compatibility re-exports at old `migration/`
 * paths.
 *
 * Normative separations for this slice:
 * - **Planning ≠ execution**
 * - **Execution ≠ production cutover**
 * - Façade never authorizes production cryptographic migration or automatic
 *   key rotation (product holds unchanged).
 */

export const CRI_TRANSFORM_PQM_EXTRACTION_SLICE = "CRI-TRANSFORM-01-B14" as const;
export const CRI_TRANSFORM_PQM_LEAF_ASSESSMENT_SLICE =
  "CRI-TRANSFORM-01-B43" as const;

export const CRI_PQM_CAPABILITY_ID = "CRI-PQM" as const;

export const CRI_PQM_EXTRACTION = {
  slice: CRI_TRANSFORM_PQM_EXTRACTION_SLICE,
  ledgerTask: "TX-P5-PQM",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  /** Existing monolithic home — remains SoT for non-extracted modules. */
  sourcePackage: "migration",
  /** Extraction home for the capability façade + extracted leaves. */
  targetPackage: "capabilities/pqc_migration",
  status: "BOUNDARY_FACADE" as const,
  /** B43+: reversible leaf extracts; not a mass move. */
  movesPerformed: true,
  mergesDualInventory: false,
  /** Planning outputs are not execution jobs. */
  planningImpliesExecution: false,
  /** Lab/demo execution paths are not production cutover. */
  executionImpliesCutover: false,
  /** Façade never grants production migrate / auto key rotation. */
  authorizesProductionMigration: false,
} as const;

export const CRI_PQM_LEAF_EXTRACT_ASSESSMENT = {
  slice: CRI_TRANSFORM_PQM_LEAF_ASSESSMENT_SLICE,
  ledgerTask: "TX-P5-PQM",
  batchId: "TX-B43-001",
  capabilityId: CRI_PQM_CAPABILITY_ID,
  moduleId: "assessment",
  fromPath: "migration/assessment/index.ts",
  toPath: "capabilities/pqc_migration/assessment.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
  /** Assessment scoring is not an execution or cutover grant. */
  assessmentImpliesCutover: false,
} as const;

export type CriPqmExtractionStatus = typeof CRI_PQM_EXTRACTION.status;
export type CriPqmLeafExtractAssessmentStatus =
  typeof CRI_PQM_LEAF_EXTRACT_ASSESSMENT.status;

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
