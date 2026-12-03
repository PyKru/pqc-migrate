/**
 * CRI-RI capability package boundary (CRI-TRANSFORM-01-B12 / TX-P3-RI first slice).
 *
 * Transform Phase 3 (mandate Phase 8) — **not** the product Phase-3 hold.
 * B12 established the package boundary + façade. B18–B31 perform reversible
 * leaf extracts (`errors`, `ids`, `operator-auth`, `broker-custody-receipt`,
 * `classification-consistency`, `controlled-pilot-acceptance`,
 * `eng17-ir-limitations`, `cri-03-authorization`, `cri-04-authorization`,
 * `cri-05-authorization`, `cri-00-residual-disposition`,
 * `cri-00-org-disposition-scaffolding`, `ingest-scale-authorization-gate`,
 * `external-hold-scaffolding`) into this package with compatibility re-exports
 * at the old `cri/` paths.
 *
 * Does not expand CRI-01/02 assurance claims. Quarantine, applicability, and
 * provenance semantics stay owned by `cri/` modules re-exported through the
 * façade (except extracted leaves).
 */

export const CRI_TRANSFORM_RI_EXTRACTION_SLICE = "CRI-TRANSFORM-01-B12" as const;
export const CRI_TRANSFORM_RI_LEAF_EXTRACT_SLICE =
  "CRI-TRANSFORM-01-B18" as const;
export const CRI_TRANSFORM_RI_LEAF_IDS_SLICE = "CRI-TRANSFORM-01-B19" as const;
export const CRI_TRANSFORM_RI_LEAF_OPERATOR_AUTH_SLICE =
  "CRI-TRANSFORM-01-B20" as const;
export const CRI_TRANSFORM_RI_LEAF_BROKER_CUSTODY_SLICE =
  "CRI-TRANSFORM-01-B21" as const;
export const CRI_TRANSFORM_RI_LEAF_CLASSIFICATION_SLICE =
  "CRI-TRANSFORM-01-B22" as const;
export const CRI_TRANSFORM_RI_LEAF_CONTROLLED_PILOT_SLICE =
  "CRI-TRANSFORM-01-B23" as const;
export const CRI_TRANSFORM_RI_LEAF_ENG17_IR_LIMITATIONS_SLICE =
  "CRI-TRANSFORM-01-B24" as const;
export const CRI_TRANSFORM_RI_LEAF_CRI03_AUTH_SLICE =
  "CRI-TRANSFORM-01-B25" as const;
export const CRI_TRANSFORM_RI_LEAF_CRI04_AUTH_SLICE =
  "CRI-TRANSFORM-01-B26" as const;
export const CRI_TRANSFORM_RI_LEAF_CRI05_AUTH_SLICE =
  "CRI-TRANSFORM-01-B27" as const;
export const CRI_TRANSFORM_RI_LEAF_CRI00_DISPOSITION_SLICE =
  "CRI-TRANSFORM-01-B28" as const;
export const CRI_TRANSFORM_RI_LEAF_CRI00_ORG_DISP_SLICE =
  "CRI-TRANSFORM-01-B29" as const;
export const CRI_TRANSFORM_RI_LEAF_INGEST_SCALE_SLICE =
  "CRI-TRANSFORM-01-B30" as const;
export const CRI_TRANSFORM_RI_LEAF_EXTERNAL_HOLD_SLICE =
  "CRI-TRANSFORM-01-B31" as const;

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
  /** B18–B31: leaf extracts; not a mass move. */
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

export const CRI_RI_LEAF_EXTRACT_IDS = {
  slice: CRI_TRANSFORM_RI_LEAF_IDS_SLICE,
  ledgerTask: "TX-P3-RI",
  batchId: "TX-B19-001",
  capabilityId: CRI_RI_CAPABILITY_ID,
  moduleId: "ids",
  fromPath: "cri/ids.ts",
  toPath: "capabilities/ri/ids.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  expandsCri0102AssuranceClaims: false,
  reversible: true,
} as const;

export const CRI_RI_LEAF_EXTRACT_OPERATOR_AUTH = {
  slice: CRI_TRANSFORM_RI_LEAF_OPERATOR_AUTH_SLICE,
  ledgerTask: "TX-P3-RI",
  batchId: "TX-B20-001",
  capabilityId: CRI_RI_CAPABILITY_ID,
  moduleId: "operator-auth",
  fromPath: "cri/operator-auth.ts",
  toPath: "capabilities/ri/operator-auth.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  expandsCri0102AssuranceClaims: false,
  reversible: true,
} as const;

export const CRI_RI_LEAF_EXTRACT_BROKER_CUSTODY = {
  slice: CRI_TRANSFORM_RI_LEAF_BROKER_CUSTODY_SLICE,
  ledgerTask: "TX-P3-RI",
  batchId: "TX-B21-001",
  capabilityId: CRI_RI_CAPABILITY_ID,
  moduleId: "broker-custody-receipt",
  fromPath: "cri/broker-custody-receipt.ts",
  toPath: "capabilities/ri/broker-custody-receipt.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  expandsCri0102AssuranceClaims: false,
  reversible: true,
} as const;

export const CRI_RI_LEAF_EXTRACT_CLASSIFICATION = {
  slice: CRI_TRANSFORM_RI_LEAF_CLASSIFICATION_SLICE,
  ledgerTask: "TX-P3-RI",
  batchId: "TX-B22-001",
  capabilityId: CRI_RI_CAPABILITY_ID,
  moduleId: "classification-consistency",
  fromPath: "cri/classification-consistency.ts",
  toPath: "capabilities/ri/classification-consistency.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  expandsCri0102AssuranceClaims: false,
  reversible: true,
} as const;

export const CRI_RI_LEAF_EXTRACT_CONTROLLED_PILOT = {
  slice: CRI_TRANSFORM_RI_LEAF_CONTROLLED_PILOT_SLICE,
  ledgerTask: "TX-P3-RI",
  batchId: "TX-B23-001",
  capabilityId: CRI_RI_CAPABILITY_ID,
  moduleId: "controlled-pilot-acceptance",
  fromPath: "cri/controlled-pilot-acceptance.ts",
  toPath: "capabilities/ri/controlled-pilot-acceptance.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  expandsCri0102AssuranceClaims: false,
  reversible: true,
} as const;

export const CRI_RI_LEAF_EXTRACT_ENG17_IR_LIMITATIONS = {
  slice: CRI_TRANSFORM_RI_LEAF_ENG17_IR_LIMITATIONS_SLICE,
  ledgerTask: "TX-P3-RI",
  batchId: "TX-B24-001",
  capabilityId: CRI_RI_CAPABILITY_ID,
  moduleId: "eng17-ir-limitations",
  fromPath: "cri/eng17-ir-limitations.ts",
  toPath: "capabilities/ri/eng17-ir-limitations.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  expandsCri0102AssuranceClaims: false,
  reversible: true,
} as const;

export const CRI_RI_LEAF_EXTRACT_CRI03_AUTH = {
  slice: CRI_TRANSFORM_RI_LEAF_CRI03_AUTH_SLICE,
  ledgerTask: "TX-P3-RI",
  batchId: "TX-B25-001",
  capabilityId: CRI_RI_CAPABILITY_ID,
  moduleId: "cri-03-authorization",
  fromPath: "cri/cri-03-authorization.ts",
  toPath: "capabilities/ri/cri-03-authorization.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  expandsCri0102AssuranceClaims: false,
  reversible: true,
} as const;

export const CRI_RI_LEAF_EXTRACT_CRI04_AUTH = {
  slice: CRI_TRANSFORM_RI_LEAF_CRI04_AUTH_SLICE,
  ledgerTask: "TX-P3-RI",
  batchId: "TX-B26-001",
  capabilityId: CRI_RI_CAPABILITY_ID,
  moduleId: "cri-04-authorization",
  fromPath: "cri/cri-04-authorization.ts",
  toPath: "capabilities/ri/cri-04-authorization.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  expandsCri0102AssuranceClaims: false,
  reversible: true,
} as const;

export const CRI_RI_LEAF_EXTRACT_CRI05_AUTH = {
  slice: CRI_TRANSFORM_RI_LEAF_CRI05_AUTH_SLICE,
  ledgerTask: "TX-P3-RI",
  batchId: "TX-B27-001",
  capabilityId: CRI_RI_CAPABILITY_ID,
  moduleId: "cri-05-authorization",
  fromPath: "cri/cri-05-authorization.ts",
  toPath: "capabilities/ri/cri-05-authorization.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  expandsCri0102AssuranceClaims: false,
  reversible: true,
} as const;

export const CRI_RI_LEAF_EXTRACT_CRI00_DISPOSITION = {
  slice: CRI_TRANSFORM_RI_LEAF_CRI00_DISPOSITION_SLICE,
  ledgerTask: "TX-P3-RI",
  batchId: "TX-B28-001",
  capabilityId: CRI_RI_CAPABILITY_ID,
  moduleId: "cri-00-residual-disposition",
  fromPath: "cri/cri-00-residual-disposition.ts",
  toPath: "capabilities/ri/cri-00-residual-disposition.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  expandsCri0102AssuranceClaims: false,
  reversible: true,
} as const;

export const CRI_RI_LEAF_EXTRACT_CRI00_ORG_DISP = {
  slice: CRI_TRANSFORM_RI_LEAF_CRI00_ORG_DISP_SLICE,
  ledgerTask: "TX-P3-RI",
  batchId: "TX-B29-001",
  capabilityId: CRI_RI_CAPABILITY_ID,
  moduleId: "cri-00-org-disposition-scaffolding",
  fromPath: "cri/cri-00-org-disposition-scaffolding.ts",
  toPath: "capabilities/ri/cri-00-org-disposition-scaffolding.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  expandsCri0102AssuranceClaims: false,
  reversible: true,
} as const;

export const CRI_RI_LEAF_EXTRACT_INGEST_SCALE = {
  slice: CRI_TRANSFORM_RI_LEAF_INGEST_SCALE_SLICE,
  ledgerTask: "TX-P3-RI",
  batchId: "TX-B30-001",
  capabilityId: CRI_RI_CAPABILITY_ID,
  moduleId: "ingest-scale-authorization-gate",
  fromPath: "cri/ingest-scale-authorization-gate.ts",
  toPath: "capabilities/ri/ingest-scale-authorization-gate.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  expandsCri0102AssuranceClaims: false,
  reversible: true,
} as const;

export const CRI_RI_LEAF_EXTRACT_EXTERNAL_HOLD = {
  slice: CRI_TRANSFORM_RI_LEAF_EXTERNAL_HOLD_SLICE,
  ledgerTask: "TX-P3-RI",
  batchId: "TX-B31-001",
  capabilityId: CRI_RI_CAPABILITY_ID,
  moduleId: "external-hold-scaffolding",
  fromPath: "cri/external-hold-scaffolding.ts",
  toPath: "capabilities/ri/external-hold-scaffolding.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  expandsCri0102AssuranceClaims: false,
  reversible: true,
} as const;

export type CriRiExtractionStatus = typeof CRI_RI_EXTRACTION.status;
export type CriRiLeafExtractStatus = typeof CRI_RI_LEAF_EXTRACT.status;
export type CriRiLeafExtractIdsStatus = typeof CRI_RI_LEAF_EXTRACT_IDS.status;
export type CriRiLeafExtractOperatorAuthStatus =
  typeof CRI_RI_LEAF_EXTRACT_OPERATOR_AUTH.status;
export type CriRiLeafExtractBrokerCustodyStatus =
  typeof CRI_RI_LEAF_EXTRACT_BROKER_CUSTODY.status;
export type CriRiLeafExtractClassificationStatus =
  typeof CRI_RI_LEAF_EXTRACT_CLASSIFICATION.status;
export type CriRiLeafExtractControlledPilotStatus =
  typeof CRI_RI_LEAF_EXTRACT_CONTROLLED_PILOT.status;
export type CriRiLeafExtractEng17IrLimitationsStatus =
  typeof CRI_RI_LEAF_EXTRACT_ENG17_IR_LIMITATIONS.status;
export type CriRiLeafExtractCri03AuthStatus =
  typeof CRI_RI_LEAF_EXTRACT_CRI03_AUTH.status;
export type CriRiLeafExtractCri04AuthStatus =
  typeof CRI_RI_LEAF_EXTRACT_CRI04_AUTH.status;
export type CriRiLeafExtractCri05AuthStatus =
  typeof CRI_RI_LEAF_EXTRACT_CRI05_AUTH.status;
export type CriRiLeafExtractCri00DispositionStatus =
  typeof CRI_RI_LEAF_EXTRACT_CRI00_DISPOSITION.status;
export type CriRiLeafExtractCri00OrgDispStatus =
  typeof CRI_RI_LEAF_EXTRACT_CRI00_ORG_DISP.status;
export type CriRiLeafExtractIngestScaleStatus =
  typeof CRI_RI_LEAF_EXTRACT_INGEST_SCALE.status;
export type CriRiLeafExtractExternalHoldStatus =
  typeof CRI_RI_LEAF_EXTRACT_EXTERNAL_HOLD.status;
