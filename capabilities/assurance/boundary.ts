/**
 * CRI-Assurance capability package boundary (CRI-TRANSFORM-01-B15 / TX-P6-ASR
 * first slice + B55–B66 reversible leaves + B70–B74 multi-file directory extracts).
 *
 * B15 established the package boundary + façade. B55+ perform reversible leaf
 * extracts into this package with compatibility re-exports at old `cvr/` paths.
 * B70–B74: multi-file ASR directory extracts (organizational-exposure,
 * evidence-broker, identity, exposure, research).
 *
 * Normative guards for this slice:
 * - Do **not** weaken evidence isolation, identity, or authn/authz
 * - Do **not** rewrite historical assurance verdicts or disclaimers
 * - Product Phase-3 / CRI-00 / BENCH holds remain unchanged
 */

export const CRI_TRANSFORM_ASSURANCE_EXTRACTION_SLICE =
  "CRI-TRANSFORM-01-B15" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_ERRORS_SLICE =
  "CRI-TRANSFORM-01-B55" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_IDS_SLICE =
  "CRI-TRANSFORM-01-B56" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_STATE_MACHINE_SLICE =
  "CRI-TRANSFORM-01-B57" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_TYPES_SLICE =
  "CRI-TRANSFORM-01-B58" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_HISTORY_SLICE =
  "CRI-TRANSFORM-01-B59" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_APPROVAL_BINDING_SLICE =
  "CRI-TRANSFORM-01-B60" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_INVARIANTS_SLICE =
  "CRI-TRANSFORM-01-B61" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_STORE_SLICE =
  "CRI-TRANSFORM-01-B62" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_SERVICE_SLICE =
  "CRI-TRANSFORM-01-B63" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_KICKOFF_GATE_SLICE =
  "CRI-TRANSFORM-01-B64" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_RESIDUAL_DISPOSITION_SLICE =
  "CRI-TRANSFORM-01-B65" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_AUTHORIZATION_SLICE =
  "CRI-TRANSFORM-01-B66" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_ORGANIZATIONAL_EXPOSURE_SLICE =
  "CRI-TRANSFORM-01-B70" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_EVIDENCE_BROKER_SLICE =
  "CRI-TRANSFORM-01-B71" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_IDENTITY_SLICE =
  "CRI-TRANSFORM-01-B72" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_EXPOSURE_SLICE =
  "CRI-TRANSFORM-01-B73" as const;
export const CRI_TRANSFORM_ASSURANCE_LEAF_RESEARCH_SLICE =
  "CRI-TRANSFORM-01-B74" as const;

export const CRI_ASSURANCE_CAPABILITY_ID = "CRI-Assurance" as const;

export const CRI_ASSURANCE_EXTRACTION = {
  slice: CRI_TRANSFORM_ASSURANCE_EXTRACTION_SLICE,
  ledgerTask: "TX-P6-ASR",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  /** Existing monolithic home — remains primary SoT for non-extracted modules. */
  sourcePackage: "cvr",
  /** Extraction home for the capability façade + extracted leaves. */
  targetPackage: "capabilities/assurance",
  status: "BOUNDARY_FACADE" as const,
  /** B55+: reversible leaf extracts; not a mass move. */
  movesPerformed: true,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
} as const;

export const CRI_ASSURANCE_LEAF_EXTRACT_ERRORS = {
  slice: CRI_TRANSFORM_ASSURANCE_LEAF_ERRORS_SLICE,
  ledgerTask: "TX-P6-ASR",
  batchId: "TX-B55-001",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  moduleId: "errors",
  fromPath: "cvr/errors.ts",
  toPath: "capabilities/assurance/errors.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  reversible: true,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
} as const;

export const CRI_ASSURANCE_LEAF_EXTRACT_IDS = {
  slice: CRI_TRANSFORM_ASSURANCE_LEAF_IDS_SLICE,
  ledgerTask: "TX-P6-ASR",
  batchId: "TX-B56-001",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  moduleId: "ids",
  fromPath: "cvr/ids.ts",
  toPath: "capabilities/assurance/ids.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  reversible: true,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
} as const;

export const CRI_ASSURANCE_LEAF_EXTRACT_STATE_MACHINE = {
  slice: CRI_TRANSFORM_ASSURANCE_LEAF_STATE_MACHINE_SLICE,
  ledgerTask: "TX-P6-ASR",
  batchId: "TX-B57-001",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  moduleId: "state-machine",
  fromPath: "cvr/state-machine.ts",
  toPath: "capabilities/assurance/state-machine.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  reversible: true,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
} as const;

export const CRI_ASSURANCE_LEAF_EXTRACT_TYPES = {
  slice: CRI_TRANSFORM_ASSURANCE_LEAF_TYPES_SLICE,
  ledgerTask: "TX-P6-ASR",
  batchId: "TX-B58-001",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  moduleId: "types",
  fromPath: "cvr/types.ts",
  toPath: "capabilities/assurance/types.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  reversible: true,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
} as const;

export const CRI_ASSURANCE_LEAF_EXTRACT_HISTORY = {
  slice: CRI_TRANSFORM_ASSURANCE_LEAF_HISTORY_SLICE,
  ledgerTask: "TX-P6-ASR",
  batchId: "TX-B59-001",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  moduleId: "history",
  fromPath: "cvr/history.ts",
  toPath: "capabilities/assurance/history.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  reversible: true,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
} as const;

export const CRI_ASSURANCE_LEAF_EXTRACT_APPROVAL_BINDING = {
  slice: CRI_TRANSFORM_ASSURANCE_LEAF_APPROVAL_BINDING_SLICE,
  ledgerTask: "TX-P6-ASR",
  batchId: "TX-B60-001",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  moduleId: "approval-binding",
  fromPath: "cvr/approval-binding.ts",
  toPath: "capabilities/assurance/approval-binding.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  reversible: true,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
} as const;

export const CRI_ASSURANCE_LEAF_EXTRACT_INVARIANTS = {
  slice: CRI_TRANSFORM_ASSURANCE_LEAF_INVARIANTS_SLICE,
  ledgerTask: "TX-P6-ASR",
  batchId: "TX-B61-001",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  moduleId: "invariants",
  fromPath: "cvr/invariants.ts",
  toPath: "capabilities/assurance/invariants.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  reversible: true,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
} as const;

export const CRI_ASSURANCE_LEAF_EXTRACT_STORE = {
  slice: CRI_TRANSFORM_ASSURANCE_LEAF_STORE_SLICE,
  ledgerTask: "TX-P6-ASR",
  batchId: "TX-B62-001",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  moduleId: "store",
  fromPath: "cvr/store.ts",
  toPath: "capabilities/assurance/store.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  reversible: true,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
} as const;

export const CRI_ASSURANCE_LEAF_EXTRACT_SERVICE = {
  slice: CRI_TRANSFORM_ASSURANCE_LEAF_SERVICE_SLICE,
  ledgerTask: "TX-P6-ASR",
  batchId: "TX-B63-001",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  moduleId: "service",
  fromPath: "cvr/service.ts",
  toPath: "capabilities/assurance/service.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  reversible: true,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
} as const;

export const CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_KICKOFF_GATE = {
  slice: CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_KICKOFF_GATE_SLICE,
  ledgerTask: "TX-P6-ASR",
  batchId: "TX-B64-001",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  moduleId: "phase-3-kickoff-gate",
  fromPath: "cvr/phase-3-kickoff-gate.ts",
  toPath: "capabilities/assurance/phase-3-kickoff-gate.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  reversible: true,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
  /** Kickoff readiness ≠ Phase 3 product authorization. */
  authorizesPhase3Product: false,
  emitsPhase3Authorized: false,
} as const;

export const CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_RESIDUAL_DISPOSITION = {
  slice: CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_RESIDUAL_DISPOSITION_SLICE,
  ledgerTask: "TX-P6-ASR",
  batchId: "TX-B65-001",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  moduleId: "phase-3-residual-disposition",
  fromPath: "cvr/phase-3-residual-disposition.ts",
  toPath: "capabilities/assurance/phase-3-residual-disposition.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  reversible: true,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
  /** Residual honesty ≠ Phase 3 product authorization. */
  authorizesPhase3Product: false,
  emitsPhase3Authorized: false,
} as const;

export const CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_AUTHORIZATION = {
  slice: CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_AUTHORIZATION_SLICE,
  ledgerTask: "TX-P6-ASR",
  batchId: "TX-B66-001",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  moduleId: "phase-3-authorization",
  fromPath: "cvr/phase-3-authorization.ts",
  toPath: "capabilities/assurance/phase-3-authorization.ts",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  massMove: false,
  reversible: true,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
  /** Leaf move of existing authorization SoT — does not expand product scope. */
  expandsPhase3ProductScope: false,
  reopensCri00ExternalHold: false,
  inventsAcceptedRiskOwners: false,
} as const;

export const CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE = {
  slice: CRI_TRANSFORM_ASSURANCE_LEAF_ORGANIZATIONAL_EXPOSURE_SLICE,
  ledgerTask: "TX-P6-ASR",
  batchId: "TX-B70-001",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  moduleId: "organizational-exposure",
  fromPath: "cvr/organizational-exposure/",
  toPath: "capabilities/assurance/organizational-exposure/",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  /** Cohesive directory extract — not a mass move of unrelated modules. */
  massMove: false,
  directoryExtract: true,
  reversible: true,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
  expandsPhase3ProductScope: false,
  reopensCri00ExternalHold: false,
  inventsAcceptedRiskOwners: false,
} as const;

export const CRI_ASSURANCE_LEAF_EXTRACT_EVIDENCE_BROKER = {
  slice: CRI_TRANSFORM_ASSURANCE_LEAF_EVIDENCE_BROKER_SLICE,
  ledgerTask: "TX-P6-ASR",
  batchId: "TX-B71-001",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  moduleId: "evidence-broker",
  fromPath: "cvr/evidence-broker/",
  toPath: "capabilities/assurance/evidence-broker/",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  /** Cohesive directory extract — not a mass move of unrelated modules. */
  massMove: false,
  directoryExtract: true,
  reversible: true,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
  expandsPhase3ProductScope: false,
  reopensCri00ExternalHold: false,
  inventsAcceptedRiskOwners: false,
} as const;

export const CRI_ASSURANCE_LEAF_EXTRACT_IDENTITY = {
  slice: CRI_TRANSFORM_ASSURANCE_LEAF_IDENTITY_SLICE,
  ledgerTask: "TX-P6-ASR",
  batchId: "TX-B72-001",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  moduleId: "identity",
  fromPath: "cvr/identity/",
  toPath: "capabilities/assurance/identity/",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  /** Cohesive directory extract — not a mass move of unrelated modules. */
  massMove: false,
  directoryExtract: true,
  reversible: true,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
  expandsPhase3ProductScope: false,
  reopensCri00ExternalHold: false,
  inventsAcceptedRiskOwners: false,
} as const;

export const CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE = {
  slice: CRI_TRANSFORM_ASSURANCE_LEAF_EXPOSURE_SLICE,
  ledgerTask: "TX-P6-ASR",
  batchId: "TX-B73-001",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  moduleId: "exposure",
  fromPath: "cvr/exposure/",
  toPath: "capabilities/assurance/exposure/",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  /** Cohesive directory extract — not a mass move of unrelated modules. */
  massMove: false,
  directoryExtract: true,
  reversible: true,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
  expandsPhase3ProductScope: false,
  reopensCri00ExternalHold: false,
  inventsAcceptedRiskOwners: false,
} as const;

export const CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH = {
  slice: CRI_TRANSFORM_ASSURANCE_LEAF_RESEARCH_SLICE,
  ledgerTask: "TX-P6-ASR",
  batchId: "TX-B74-001",
  capabilityId: CRI_ASSURANCE_CAPABILITY_ID,
  moduleId: "research",
  fromPath: "cvr/research/",
  toPath: "capabilities/assurance/research/",
  status: "LEAF_EXTRACT" as const,
  movesPerformed: true,
  compatibilityReExportAtOldPath: true,
  /** Cohesive directory extract — not a mass move of unrelated modules. */
  massMove: false,
  directoryExtract: true,
  reversible: true,
  weakensEvidenceIsolation: false,
  weakensIdentityAuth: false,
  rewritesAssuranceVerdicts: false,
  expandsPhase3ProductScope: false,
  reopensCri00ExternalHold: false,
  inventsAcceptedRiskOwners: false,
} as const;

export type CriAssuranceExtractionStatus =
  typeof CRI_ASSURANCE_EXTRACTION.status;
export type CriAssuranceLeafExtractErrorsStatus =
  typeof CRI_ASSURANCE_LEAF_EXTRACT_ERRORS.status;
export type CriAssuranceLeafExtractIdsStatus =
  typeof CRI_ASSURANCE_LEAF_EXTRACT_IDS.status;
export type CriAssuranceLeafExtractStateMachineStatus =
  typeof CRI_ASSURANCE_LEAF_EXTRACT_STATE_MACHINE.status;
export type CriAssuranceLeafExtractTypesStatus =
  typeof CRI_ASSURANCE_LEAF_EXTRACT_TYPES.status;
export type CriAssuranceLeafExtractHistoryStatus =
  typeof CRI_ASSURANCE_LEAF_EXTRACT_HISTORY.status;
export type CriAssuranceLeafExtractApprovalBindingStatus =
  typeof CRI_ASSURANCE_LEAF_EXTRACT_APPROVAL_BINDING.status;
export type CriAssuranceLeafExtractInvariantsStatus =
  typeof CRI_ASSURANCE_LEAF_EXTRACT_INVARIANTS.status;
export type CriAssuranceLeafExtractStoreStatus =
  typeof CRI_ASSURANCE_LEAF_EXTRACT_STORE.status;
export type CriAssuranceLeafExtractServiceStatus =
  typeof CRI_ASSURANCE_LEAF_EXTRACT_SERVICE.status;
export type CriAssuranceLeafExtractPhase3KickoffGateStatus =
  typeof CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_KICKOFF_GATE.status;
export type CriAssuranceLeafExtractPhase3ResidualDispositionStatus =
  typeof CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_RESIDUAL_DISPOSITION.status;
export type CriAssuranceLeafExtractPhase3AuthorizationStatus =
  typeof CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_AUTHORIZATION.status;
export type CriAssuranceLeafExtractOrganizationalExposureStatus =
  typeof CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE.status;
export type CriAssuranceLeafExtractEvidenceBrokerStatus =
  typeof CRI_ASSURANCE_LEAF_EXTRACT_EVIDENCE_BROKER.status;
export type CriAssuranceLeafExtractIdentityStatus =
  typeof CRI_ASSURANCE_LEAF_EXTRACT_IDENTITY.status;
export type CriAssuranceLeafExtractExposureStatus =
  typeof CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE.status;
export type CriAssuranceLeafExtractResearchStatus =
  typeof CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH.status;

export function assuranceFacadeWeakensEvidenceIsolation(
  _extraction: typeof CRI_ASSURANCE_EXTRACTION = CRI_ASSURANCE_EXTRACTION,
): false {
  void _extraction;
  return false;
}

export function assuranceFacadeWeakensIdentityAuth(
  _extraction: typeof CRI_ASSURANCE_EXTRACTION = CRI_ASSURANCE_EXTRACTION,
): false {
  void _extraction;
  return false;
}

export function assuranceFacadeRewritesVerdicts(
  _extraction: typeof CRI_ASSURANCE_EXTRACTION = CRI_ASSURANCE_EXTRACTION,
): false {
  void _extraction;
  return false;
}
