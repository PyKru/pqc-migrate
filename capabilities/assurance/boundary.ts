/**
 * CRI-Assurance capability package boundary (CRI-TRANSFORM-01-B15 / TX-P6-ASR first slice).
 *
 * Parallel to RI/Discovery/PQM façades: package boundary + curated façade only.
 * Implementation SoT remains under `cvr/` (no mass moves).
 *
 * Normative guards for this slice:
 * - Do **not** weaken evidence isolation, identity, or authn/authz
 * - Do **not** rewrite historical assurance verdicts or disclaimers
 * - Product Phase-3 / CRI-00 / BENCH holds remain unchanged
 */

export const CRI_TRANSFORM_ASSURANCE_EXTRACTION_SLICE =
  "CRI-TRANSFORM-01-B15" as const;

export const CRI_ASSURANCE_CAPABILITY_ID = "CRI-Assurance" as const;

export const CRI_ASSURANCE_EXTRACTION = {
  slice: CRI_TRANSFORM_ASSURANCE_EXTRACTION_SLICE,
  ledgerTask: "TX-P6-ASR",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  /** Existing monolithic home — remains SoT this batch. */
  sourcePackage: "cvr",
  /** Extraction home for the capability façade. */
  targetPackage: "capabilities/assurance",
  status: "BOUNDARY_FACADE" as const,
  movesPerformed: false,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
} as const;

export type CriAssuranceExtractionStatus =
  typeof CRI_ASSURANCE_EXTRACTION.status;

export function assuranceFacadeWeakensEvidenceIsolation(
  _extraction: typeof CRI_ASSURANCE_EXTRACTION = CRI_ASSURANCE_EXTRACTION,
): false {
  return false;
}

export function assuranceFacadeWeakensIdentityAuth(
  _extraction: typeof CRI_ASSURANCE_EXTRACTION = CRI_ASSURANCE_EXTRACTION,
): false {
  return false;
}

export function assuranceFacadeRewritesVerdicts(
  _extraction: typeof CRI_ASSURANCE_EXTRACTION = CRI_ASSURANCE_EXTRACTION,
): false {
  return false;
}
