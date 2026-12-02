/**
 * CRI-Discovery capability package boundary (CRI-TRANSFORM-01-B13 / TX-P4-DISC first slice).
 *
 * Parallel to TX-P3-RI B12: package boundary + curated façade only.
 * Implementation SoT remains under `discovery/` (no mass moves).
 *
 * Does not merge Model A/B inventories (ADR 0002). Model B labels stay labels.
 */

export const CRI_TRANSFORM_DISCOVERY_EXTRACTION_SLICE =
  "CRI-TRANSFORM-01-B13" as const;

export const CRI_DISCOVERY_CAPABILITY_ID = "CRI-Discovery" as const;

export const CRI_DISCOVERY_EXTRACTION = {
  slice: CRI_TRANSFORM_DISCOVERY_EXTRACTION_SLICE,
  ledgerTask: "TX-P4-DISC",
  capabilityId: CRI_DISCOVERY_CAPABILITY_ID,
  /** Existing monolithic home — remains SoT this batch. */
  sourcePackage: "discovery",
  /** Extraction home for the capability façade. */
  targetPackage: "capabilities/discovery",
  status: "BOUNDARY_FACADE" as const,
  movesPerformed: false,
  mergesDualInventory: false,
  preservesModelBInventoryLabels: true,
} as const;

export type CriDiscoveryExtractionStatus =
  typeof CRI_DISCOVERY_EXTRACTION.status;
