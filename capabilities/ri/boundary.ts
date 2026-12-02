/**
 * CRI-RI capability package boundary (CRI-TRANSFORM-01-B12 / TX-P3-RI first slice).
 *
 * Transform Phase 3 (mandate Phase 8) — **not** the product Phase-3 hold.
 * B12 established the package boundary + façade. B18 performs the first
 * reversible leaf extract (`errors`) into this package with a compatibility
 * re-export at `cri/errors.ts`.
 *
 * Does not expand CRI-01/02 assurance claims. Quarantine, applicability, and
 * provenance semantics stay owned by `cri/` modules re-exported through the
 * façade (except extracted leaves).
 */

export const CRI_TRANSFORM_RI_EXTRACTION_SLICE = "CRI-TRANSFORM-01-B12" as const;
export const CRI_TRANSFORM_RI_LEAF_EXTRACT_SLICE =
  "CRI-TRANSFORM-01-B18" as const;

export const CRI_RI_CAPABILITY_ID = "CRI-RI" as const;

export const CRI_RI_EXTRACTION = {
  slice: CRI_TRANSFORM_RI_EXTRACTION_SLICE,
  ledgerTask: "TX-P3-RI",
  capabilityId: CRI_RI_CAPABILITY_ID,
  /** Existing monolithic home — remains primary SoT for non-extracted modules. */
  sourcePackage: "cri",
  /** Extraction home for the capability façade + extracted leaves. */
  targetPackage: "capabilities/ri",
  status: "BOUNDARY_FACADE" as const,
  /** B18: first leaf (`errors`) extracted; not a mass move. */
  movesPerformed: true,
  expandsCri0102AssuranceClaims: false,
  preservesQuarantineApplicabilityProvenance: true,
} as const;

export const CRI_RI_LEAF_EXTRACT = {
  slice: CRI_TRANSFORM_RI_LEAF_EXTRACT_SLICE,
  ledgerTask: "TX-P3-RI",
  batchId: "TX-B18-001",
  capabilityId: CRI_RI_CAPABILITY_ID,
  moduleId: "errors",
  fromPath: "cri/errors.ts",
  toPath: "capabilities/ri/errors.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  expandsCri0102AssuranceClaims: false,
  reversible: true,
} as const;

export type CriRiExtractionStatus = typeof CRI_RI_EXTRACTION.status;
export type CriRiLeafExtractStatus = typeof CRI_RI_LEAF_EXTRACT.status;
