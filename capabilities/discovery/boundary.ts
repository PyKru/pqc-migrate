/**
 * CRI-Discovery capability package boundary (CRI-TRANSFORM-01-B13 / TX-P4-DISC
 * first slice + B32 first reversible leaf).
 *
 * B13 established the package boundary + façade. B32 performs a reversible
 * leaf extract (`safe-fs`) into this package with a compatibility re-export
 * at the old `discovery/` path.
 *
 * Does not merge Model A/B inventories (ADR 0002). Model B labels stay labels.
 */

export const CRI_TRANSFORM_DISCOVERY_EXTRACTION_SLICE =
  "CRI-TRANSFORM-01-B13" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_SAFE_FS_SLICE =
  "CRI-TRANSFORM-01-B32" as const;

export const CRI_DISCOVERY_CAPABILITY_ID = "CRI-Discovery" as const;

export const CRI_DISCOVERY_EXTRACTION = {
  slice: CRI_TRANSFORM_DISCOVERY_EXTRACTION_SLICE,
  ledgerTask: "TX-P4-DISC",
  capabilityId: CRI_DISCOVERY_CAPABILITY_ID,
  /** Existing monolithic home — remains SoT for non-extracted modules. */
  sourcePackage: "discovery",
  /** Extraction home for the capability façade + extracted leaves. */
  targetPackage: "capabilities/discovery",
  status: "BOUNDARY_FACADE" as const,
  /** B32: reversible leaf extract; not a mass move. */
  movesPerformed: true,
  mergesDualInventory: false,
  preservesModelBInventoryLabels: true,
} as const;

export const CRI_DISCOVERY_LEAF_EXTRACT_SAFE_FS = {
  slice: CRI_TRANSFORM_DISCOVERY_LEAF_SAFE_FS_SLICE,
  ledgerTask: "TX-P4-DISC",
  batchId: "TX-B32-001",
  capabilityId: CRI_DISCOVERY_CAPABILITY_ID,
  moduleId: "safe-fs",
  fromPath: "discovery/safe-fs.ts",
  toPath: "capabilities/discovery/safe-fs.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
} as const;

export type CriDiscoveryExtractionStatus =
  typeof CRI_DISCOVERY_EXTRACTION.status;
export type CriDiscoveryLeafExtractSafeFsStatus =
  typeof CRI_DISCOVERY_LEAF_EXTRACT_SAFE_FS.status;
