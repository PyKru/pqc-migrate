/**
 * CRI-RI capability package boundary (CRI-TRANSFORM-01-B12 / TX-P3-RI first slice).
 *
 * Transform Phase 3 (mandate Phase 8) — **not** the product Phase-3 hold.
 * This batch establishes the package boundary + façade only. Implementation
 * SoT remains under `cri/` (no mass moves / no single-module relocation yet).
 *
 * Does not expand CRI-01/02 assurance claims. Quarantine, applicability, and
 * provenance semantics stay owned by `cri/` modules re-exported through the
 * façade.
 */

export const CRI_TRANSFORM_RI_EXTRACTION_SLICE = "CRI-TRANSFORM-01-B12" as const;

export const CRI_RI_CAPABILITY_ID = "CRI-RI" as const;

export const CRI_RI_EXTRACTION = {
  slice: CRI_TRANSFORM_RI_EXTRACTION_SLICE,
  ledgerTask: "TX-P3-RI",
  capabilityId: CRI_RI_CAPABILITY_ID,
  /** Existing monolithic home — remains SoT this batch. */
  sourcePackage: "cri",
  /** Extraction home for the capability façade. */
  targetPackage: "capabilities/ri",
  status: "BOUNDARY_FACADE" as const,
  movesPerformed: false,
  expandsCri0102AssuranceClaims: false,
  preservesQuarantineApplicabilityProvenance: true,
} as const;

export type CriRiExtractionStatus = typeof CRI_RI_EXTRACTION.status;
