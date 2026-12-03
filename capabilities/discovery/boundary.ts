/**
 * CRI-Discovery capability package boundary (CRI-TRANSFORM-01-B13 / TX-P4-DISC
 * first slice + B32–B42 reversible leaves).
 *
 * B13 established the package boundary + façade. B32+ perform reversible leaf
 * extracts into this package with compatibility re-exports at old `discovery/`
 * paths.
 *
 * Does not merge Model A/B inventories (ADR 0002). Model B labels stay labels.
 */

export const CRI_TRANSFORM_DISCOVERY_EXTRACTION_SLICE =
  "CRI-TRANSFORM-01-B13" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_SAFE_FS_SLICE =
  "CRI-TRANSFORM-01-B32" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_CONFIDENCE_SLICE =
  "CRI-TRANSFORM-01-B33" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_PRIORITIZE_SLICE =
  "CRI-TRANSFORM-01-B34" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_CLASSIFY_SLICE =
  "CRI-TRANSFORM-01-B35" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_SCOPE_SLICE =
  "CRI-TRANSFORM-01-B36" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_IDENTITY_SLICE =
  "CRI-TRANSFORM-01-B37" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_TLS_SEMANTICS_SLICE =
  "CRI-TRANSFORM-01-B38" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_INVENTORY_CUSTODY_SLICE =
  "CRI-TRANSFORM-01-B39" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_ORCHESTRATOR_SLICE =
  "CRI-TRANSFORM-01-B40" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_TYPES_SLICE =
  "CRI-TRANSFORM-01-B41" as const;
export const CRI_TRANSFORM_DISCOVERY_LEAF_CBOM_BRIDGE_SLICE =
  "CRI-TRANSFORM-01-B42" as const;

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
  /** B32+: reversible leaf extracts; not a mass move. */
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

export const CRI_DISCOVERY_LEAF_EXTRACT_CONFIDENCE = {
  slice: CRI_TRANSFORM_DISCOVERY_LEAF_CONFIDENCE_SLICE,
  ledgerTask: "TX-P4-DISC",
  batchId: "TX-B33-001",
  capabilityId: CRI_DISCOVERY_CAPABILITY_ID,
  moduleId: "confidence",
  fromPath: "discovery/confidence.ts",
  toPath: "capabilities/discovery/confidence.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
} as const;

export const CRI_DISCOVERY_LEAF_EXTRACT_PRIORITIZE = {
  slice: CRI_TRANSFORM_DISCOVERY_LEAF_PRIORITIZE_SLICE,
  ledgerTask: "TX-P4-DISC",
  batchId: "TX-B34-001",
  capabilityId: CRI_DISCOVERY_CAPABILITY_ID,
  moduleId: "prioritize",
  fromPath: "discovery/prioritize.ts",
  toPath: "capabilities/discovery/prioritize.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
} as const;

export const CRI_DISCOVERY_LEAF_EXTRACT_CLASSIFY = {
  slice: CRI_TRANSFORM_DISCOVERY_LEAF_CLASSIFY_SLICE,
  ledgerTask: "TX-P4-DISC",
  batchId: "TX-B35-001",
  capabilityId: CRI_DISCOVERY_CAPABILITY_ID,
  moduleId: "classify",
  fromPath: "discovery/classify.ts",
  toPath: "capabilities/discovery/classify.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
} as const;

export const CRI_DISCOVERY_LEAF_EXTRACT_SCOPE = {
  slice: CRI_TRANSFORM_DISCOVERY_LEAF_SCOPE_SLICE,
  ledgerTask: "TX-P4-DISC",
  batchId: "TX-B36-001",
  capabilityId: CRI_DISCOVERY_CAPABILITY_ID,
  moduleId: "scope",
  fromPath: "discovery/scope.ts",
  toPath: "capabilities/discovery/scope.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
} as const;

export const CRI_DISCOVERY_LEAF_EXTRACT_IDENTITY = {
  slice: CRI_TRANSFORM_DISCOVERY_LEAF_IDENTITY_SLICE,
  ledgerTask: "TX-P4-DISC",
  batchId: "TX-B37-001",
  capabilityId: CRI_DISCOVERY_CAPABILITY_ID,
  moduleId: "identity",
  fromPath: "discovery/identity.ts",
  toPath: "capabilities/discovery/identity.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
} as const;

export const CRI_DISCOVERY_LEAF_EXTRACT_TLS_SEMANTICS = {
  slice: CRI_TRANSFORM_DISCOVERY_LEAF_TLS_SEMANTICS_SLICE,
  ledgerTask: "TX-P4-DISC",
  batchId: "TX-B38-001",
  capabilityId: CRI_DISCOVERY_CAPABILITY_ID,
  moduleId: "tls-semantics",
  fromPath: "discovery/tls-semantics.ts",
  toPath: "capabilities/discovery/tls-semantics.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
} as const;

export const CRI_DISCOVERY_LEAF_EXTRACT_INVENTORY_CUSTODY = {
  slice: CRI_TRANSFORM_DISCOVERY_LEAF_INVENTORY_CUSTODY_SLICE,
  ledgerTask: "TX-P4-DISC",
  batchId: "TX-B39-001",
  capabilityId: CRI_DISCOVERY_CAPABILITY_ID,
  moduleId: "inventory-custody",
  fromPath: "discovery/inventory-custody.ts",
  toPath: "capabilities/discovery/inventory-custody.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
} as const;

export const CRI_DISCOVERY_LEAF_EXTRACT_ORCHESTRATOR = {
  slice: CRI_TRANSFORM_DISCOVERY_LEAF_ORCHESTRATOR_SLICE,
  ledgerTask: "TX-P4-DISC",
  batchId: "TX-B40-001",
  capabilityId: CRI_DISCOVERY_CAPABILITY_ID,
  moduleId: "orchestrator",
  fromPath: "discovery/orchestrator.ts",
  toPath: "capabilities/discovery/orchestrator.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
} as const;

export const CRI_DISCOVERY_LEAF_EXTRACT_TYPES = {
  slice: CRI_TRANSFORM_DISCOVERY_LEAF_TYPES_SLICE,
  ledgerTask: "TX-P4-DISC",
  batchId: "TX-B41-001",
  capabilityId: CRI_DISCOVERY_CAPABILITY_ID,
  moduleId: "types",
  fromPath: "discovery/types.ts",
  toPath: "capabilities/discovery/types.ts",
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
export type CriDiscoveryLeafExtractConfidenceStatus =
  typeof CRI_DISCOVERY_LEAF_EXTRACT_CONFIDENCE.status;
export type CriDiscoveryLeafExtractPrioritizeStatus =
  typeof CRI_DISCOVERY_LEAF_EXTRACT_PRIORITIZE.status;
export type CriDiscoveryLeafExtractClassifyStatus =
  typeof CRI_DISCOVERY_LEAF_EXTRACT_CLASSIFY.status;
export type CriDiscoveryLeafExtractScopeStatus =
  typeof CRI_DISCOVERY_LEAF_EXTRACT_SCOPE.status;
export type CriDiscoveryLeafExtractIdentityStatus =
  typeof CRI_DISCOVERY_LEAF_EXTRACT_IDENTITY.status;
export type CriDiscoveryLeafExtractTlsSemanticsStatus =
  typeof CRI_DISCOVERY_LEAF_EXTRACT_TLS_SEMANTICS.status;
export type CriDiscoveryLeafExtractInventoryCustodyStatus =
  typeof CRI_DISCOVERY_LEAF_EXTRACT_INVENTORY_CUSTODY.status;
export type CriDiscoveryLeafExtractOrchestratorStatus =
  typeof CRI_DISCOVERY_LEAF_EXTRACT_ORCHESTRATOR.status;
export const CRI_DISCOVERY_LEAF_EXTRACT_CBOM_BRIDGE = {
  slice: CRI_TRANSFORM_DISCOVERY_LEAF_CBOM_BRIDGE_SLICE,
  ledgerTask: "TX-P4-DISC",
  batchId: "TX-B42-001",
  capabilityId: CRI_DISCOVERY_CAPABILITY_ID,
  moduleId: "cbom-bridge",
  fromPath: "discovery/cbom-bridge.ts",
  toPath: "capabilities/discovery/cbom-bridge.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  mergesDualInventory: false,
  reversible: true,
} as const;

export type CriDiscoveryLeafExtractTypesStatus =
  typeof CRI_DISCOVERY_LEAF_EXTRACT_TYPES.status;
export type CriDiscoveryLeafExtractCbomBridgeStatus =
  typeof CRI_DISCOVERY_LEAF_EXTRACT_CBOM_BRIDGE.status;
