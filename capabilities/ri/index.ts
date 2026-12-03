/**
 * CRI-RI capability façade (TX-P3-RI / CRI-TRANSFORM-01-B12 + B18–B31 leaves).
 *
 * Curated re-exports from existing `cri/` SoT, plus extracted leaves hosted
 * under this package. Intentionally **not** a `export * from "../../cri"`
 * barrel — avoids expanding CRI-01/02 assurance claim surfaces.
 */

export {
  CRI_TRANSFORM_RI_EXTRACTION_SLICE,
  CRI_TRANSFORM_RI_LEAF_EXTRACT_SLICE,
  CRI_TRANSFORM_RI_LEAF_IDS_SLICE,
  CRI_TRANSFORM_RI_LEAF_OPERATOR_AUTH_SLICE,
  CRI_TRANSFORM_RI_LEAF_BROKER_CUSTODY_SLICE,
  CRI_TRANSFORM_RI_LEAF_CLASSIFICATION_SLICE,
  CRI_TRANSFORM_RI_LEAF_CONTROLLED_PILOT_SLICE,
  CRI_TRANSFORM_RI_LEAF_ENG17_IR_LIMITATIONS_SLICE,
  CRI_TRANSFORM_RI_LEAF_CRI03_AUTH_SLICE,
  CRI_TRANSFORM_RI_LEAF_CRI04_AUTH_SLICE,
  CRI_TRANSFORM_RI_LEAF_CRI05_AUTH_SLICE,
  CRI_TRANSFORM_RI_LEAF_CRI00_DISPOSITION_SLICE,
  CRI_TRANSFORM_RI_LEAF_CRI00_ORG_DISP_SLICE,
  CRI_TRANSFORM_RI_LEAF_INGEST_SCALE_SLICE,
  CRI_TRANSFORM_RI_LEAF_EXTERNAL_HOLD_SLICE,
  CRI_RI_CAPABILITY_ID,
  CRI_RI_EXTRACTION,
  CRI_RI_LEAF_EXTRACT,
  CRI_RI_LEAF_EXTRACT_IDS,
  CRI_RI_LEAF_EXTRACT_OPERATOR_AUTH,
  CRI_RI_LEAF_EXTRACT_BROKER_CUSTODY,
  CRI_RI_LEAF_EXTRACT_CLASSIFICATION,
  CRI_RI_LEAF_EXTRACT_CONTROLLED_PILOT,
  CRI_RI_LEAF_EXTRACT_ENG17_IR_LIMITATIONS,
  CRI_RI_LEAF_EXTRACT_CRI03_AUTH,
  CRI_RI_LEAF_EXTRACT_CRI04_AUTH,
  CRI_RI_LEAF_EXTRACT_CRI05_AUTH,
  CRI_RI_LEAF_EXTRACT_CRI00_DISPOSITION,
  CRI_RI_LEAF_EXTRACT_CRI00_ORG_DISP,
  CRI_RI_LEAF_EXTRACT_INGEST_SCALE,
  CRI_RI_LEAF_EXTRACT_EXTERNAL_HOLD,
} from "./boundary";
export type {
  CriRiExtractionStatus,
  CriRiLeafExtractStatus,
  CriRiLeafExtractIdsStatus,
  CriRiLeafExtractOperatorAuthStatus,
  CriRiLeafExtractBrokerCustodyStatus,
  CriRiLeafExtractClassificationStatus,
  CriRiLeafExtractControlledPilotStatus,
  CriRiLeafExtractEng17IrLimitationsStatus,
  CriRiLeafExtractCri03AuthStatus,
  CriRiLeafExtractCri04AuthStatus,
  CriRiLeafExtractCri05AuthStatus,
  CriRiLeafExtractCri00DispositionStatus,
  CriRiLeafExtractCri00OrgDispStatus,
  CriRiLeafExtractIngestScaleStatus,
  CriRiLeafExtractExternalHoldStatus,
} from "./boundary";

/** B18 leaf extract — domain errors SoT now lives here. */
export { CriDomainError } from "./errors";
export type { CriErrorCode } from "./errors";

/** B19 leaf extract — SRM identifier helpers SoT now lives here. */
export {
  deterministicToken,
  newSrmId,
  contentSha256,
  canonicalJson,
  digestCanonical,
  parameterTupleHash,
} from "./ids";
export type { SrmIdKind } from "./ids";

/** B20 leaf extract — operator auth boundaries SoT now lives here. */
export {
  AUTHORIZE_RESEARCH_MUTATION,
  actorLabel,
  requireReconcileOperator,
  requireResearchReviewer,
  requireHistoryRewriteAuthority,
} from "./operator-auth";
export type { CriOperatorRole, CriAuthContext } from "./operator-auth";

/** B21 leaf extract — broker custody receipt SoT now lives here. */
export {
  BROKER_CUSTODY_DIGEST_NOTE_RE,
  BROKER_CUSTODY_ISSUED_AT_NOTE_RE,
  BROKER_CUSTODY_RECEIPT_NOTE_RE,
  issueBrokerCustodyReceipt,
  verifyBrokerCustodyReceipt,
  extractBrokerEvidenceId,
  extractBrokerCustodyReceiptParts,
  sourceHasLiveBrokerVerifiedCustody,
} from "./broker-custody-receipt";
export type { BrokerCustodyReceiptParts } from "./broker-custody-receipt";

/** B22 leaf extract — classification consistency (L-FA1) SoT now lives here. */
export {
  evaluateStructureConsistency,
  consistencyBlocksTrusted,
} from "./classification-consistency";
export type { StructureConsistencyResult } from "./classification-consistency";

/** B23 leaf extract — controlled-pilot acceptance assessment SoT now lives here. */
export {
  CONTROLLED_PILOT_CAPABILITY_TIP,
  CONTROLLED_PILOT_SCHEMA_VERSION,
  CONTROLLED_PILOT_ENG16_VERDICT,
  CONTROLLED_PILOT_ASSESSMENT_VERDICT,
  CONTROLLED_PILOT_ASSESSMENT_STATUS,
  CONTROLLED_PILOT_ENGINEERING_SLICE,
  CONTROLLED_PILOT_NON_CLAIMS,
  CONTROLLED_PILOT_CONSTRAINTS,
  CONTROLLED_PILOT_PACK_DOCUMENTS,
  CONTROLLED_PILOT_EVIDENCE_PATH,
  buildControlledPilotAcceptanceEvidence,
  controlledPilotAcceptanceDigest,
  readControlledPilotEvidenceFile,
  assertControlledPilotEvidenceConsistent,
} from "./controlled-pilot-acceptance";
export type { ControlledPilotAcceptanceEvidence } from "./controlled-pilot-acceptance";

/** B24 leaf extract — ENG-17 IR limitations honesty SoT now lives here. */
export {
  ENG17_IR_LIMITATIONS_SLICE,
  ENG17_IR_LIMITATIONS_HONESTY_STATUS,
  ENG17_IR_LIMITATIONS_RETENTION_STATUS,
  ENG17_IR_LIMITATION_IDS,
  ENG17_IR_LIMITATION_POSTURE,
  ENG17_RETAINED_ENG16_LOW_RESIDUALS,
  ENG17_IR_SPONSOR_CHECKLIST_ITEMS,
  ENG17_IR_CHECKBOX_UNCHECKED,
  ENG17_IR_STRING_LOCK_CLASS,
  ENG17_IR_NON_CLAIMS,
  ENG17_IR_PACK_DOCUMENTS,
  ENG17_IR_EVIDENCE_PATH,
  ENG17_IR_PINNED_ASSESSMENT,
  buildEng17IrLimitationsEvidence,
  eng17IrLimitationsDigest,
  readEng17IrLimitationsEvidenceFile,
  assertEng17IrLimitationsEvidenceConsistent,
} from "./eng17-ir-limitations";
export type {
  Eng17IrLimitationId,
  Eng17IrLimitationsEvidence,
} from "./eng17-ir-limitations";

/** B25 leaf extract — CRI-03 authorization lock SoT now lives here. */
export {
  CRI03_ENGINEERING_SLICE,
  CRI03_AUTHORIZATION_STATUS,
  CRI03_IMPLEMENTATION_STATUS,
  CRI03_CAPABILITY,
  CRI03_GRANT_SOURCE,
  CRI03_GRANT_RECORDED_AT,
  CRI03_SCHEMA_VERSION,
  CRI03_A1_CUSTODY_STATUS,
  CRI03_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
  CRI03_CRI00_DISPOSITION,
  CRI03_CRI00_TRACKING,
  CRI03_OWNER_STATE,
  CRI03_ACCEPTED_RISK_COUNT,
  CRI03_CONTROLS_FILE,
  CRI03_EVIDENCE_PATH,
  CRI03_PACK_DOCUMENTS,
  CRI03_EXECUTION_TREES,
  CRI03_AUTHORIZED_CAPABILITIES,
  CRI03_EXPLICITLY_EXCLUDED,
  CRI03_NON_CLAIMS,
  CRI03_REJECTED_INFERENCES,
  buildCri03AuthorizationEvidence,
  cri03AuthorizationDigest,
  readCri03AuthorizationEvidenceFile,
  assertCri03AuthorizationEvidenceConsistent,
  assertCri03ExecutionTreesPresent,
} from "./cri-03-authorization";
export type { Cri03AuthorizationEvidence } from "./cri-03-authorization";

/** B26 leaf extract — CRI-04 authorization lock SoT now lives here. */
export {
  CRI04_ENGINEERING_SLICE,
  CRI04_AUTHORIZATION_STATUS,
  CRI04_IMPLEMENTATION_STATUS,
  CRI04_CAPABILITY,
  CRI04_GRANT_SOURCE,
  CRI04_GRANT_RECORDED_AT,
  CRI04_SCHEMA_VERSION,
  CRI04_A1_CUSTODY_STATUS,
  CRI04_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
  CRI04_CRI00_DISPOSITION,
  CRI04_CRI00_TRACKING,
  CRI04_OWNER_STATE,
  CRI04_ACCEPTED_RISK_COUNT,
  CRI04_CONTROLS_FILE,
  CRI04_EVIDENCE_PATH,
  CRI04_PACK_DOCUMENTS,
  CRI04_EXECUTION_TREES,
  CRI04_AUTHORIZED_CAPABILITIES,
  CRI04_EXPLICITLY_EXCLUDED,
  CRI04_NON_CLAIMS,
  CRI04_REJECTED_INFERENCES,
  buildCri04AuthorizationEvidence,
  cri04AuthorizationDigest,
  readCri04AuthorizationEvidenceFile,
  assertCri04AuthorizationEvidenceConsistent,
  assertCri04ExecutionTreesPresent,
} from "./cri-04-authorization";
export type { Cri04AuthorizationEvidence } from "./cri-04-authorization";

/** B27 leaf extract — CRI-05 authorization lock SoT now lives here. */
export {
  CRI05_ENGINEERING_SLICE,
  CRI05_AUTHORIZATION_STATUS,
  CRI05_IMPLEMENTATION_STATUS,
  CRI05_CAPABILITY,
  CRI05_GRANT_SOURCE,
  CRI05_GRANT_RECORDED_AT,
  CRI05_SCHEMA_VERSION,
  CRI05_A1_CUSTODY_STATUS,
  CRI05_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
  CRI05_CRI00_DISPOSITION,
  CRI05_CRI00_TRACKING,
  CRI05_OWNER_STATE,
  CRI05_ACCEPTED_RISK_COUNT,
  CRI05_CONTROLS_FILE,
  CRI05_EVIDENCE_PATH,
  CRI05_PACK_DOCUMENTS,
  CRI05_EXECUTION_TREES,
  CRI05_AUTHORIZED_CAPABILITIES,
  CRI05_EXPLICITLY_EXCLUDED,
  CRI05_NON_CLAIMS,
  CRI05_REJECTED_INFERENCES,
  buildCri05AuthorizationEvidence,
  cri05AuthorizationDigest,
  readCri05AuthorizationEvidenceFile,
  assertCri05AuthorizationEvidenceConsistent,
  assertCri05ExecutionTreesPresent,
} from "./cri-05-authorization";
export type { Cri05AuthorizationEvidence } from "./cri-05-authorization";

/** B28 leaf extract — CRI-00 residual disposition honesty SoT now lives here. */
export {
  CRI_00_INDEPENDENT_REVIEW_TIP,
  CRI_00_INDEPENDENT_VERDICT,
  CRI_00_RESIDUAL_DISPOSITION_STATUS,
  CRI_00_ENGINEERING_DISPOSITION_STATUS,
  CRI_00_TRACKING_STATUS,
  CRI_00_ENGINEERING_SLICE,
  CRI_00_FINDING_IDS,
  CRI_00_FINDING_ENGINEERING_POSTURE,
  CRI_00_INTERIM_RESTRICTIONS,
  CRI_00_NON_CLAIMS,
  CRI_00_PACK_DOCUMENTS,
  CRI_00_EVIDENCE_PATH,
  buildCri00ResidualDispositionEvidence,
  cri00ResidualDispositionDigest,
  readCri00DispositionEvidenceFile,
  assertCri00DispositionEvidenceConsistent,
} from "./cri-00-residual-disposition";
export type {
  Cri00FindingId,
  Cri00ResidualDispositionEvidence,
} from "./cri-00-residual-disposition";

/** B29 leaf extract — CRI-00 org disposition scaffolding SoT now lives here. */
export {
  CRI_00_ORG_DISP_ENGINEERING_SLICE,
  CRI_00_ORG_DISPOSITION_SCAFFOLDING_STATUS,
  CRI_00_HANDOFF_LIFECYCLE_HIGHEST_EVIDENCED,
  CRI_00_HANDOFF_SUBMISSION_STATUS,
  CRI_00_ORG_AUTHORITY_DECISION_FILL_FIELDS,
  CRI_00_ORG_AUTHORITY_OWNER_FILL_FIELDS,
  CRI_00_ORG_AUTHORITY_ACK_FILL_FIELDS,
  CRI_00_ORG_AUTHORITY_TRANSMISSION_FILL_FIELDS,
  CRI_00_VERIFIED_HANDOFF,
  buildCri00OrgAuthorityMustFill,
  CRI_00_ORG_DISP_NON_CLAIMS,
  CRI_00_ORG_DISP_PACK_DOCUMENTS,
  CRI_00_ORG_DISP_EVIDENCE_PATH,
  buildCri00OrgDispositionScaffoldingEvidence,
  cri00OrgDispositionScaffoldingDigest,
  readCri00OrgDispositionScaffoldingEvidenceFile,
  assertCri00OrgDispositionScaffoldingEvidenceConsistent,
} from "./cri-00-org-disposition-scaffolding";
export type {
  Cri00OrgAuthorityFillBucket,
  Cri00OrgDispositionScaffoldingEvidence,
} from "./cri-00-org-disposition-scaffolding";

/** B30 leaf extract — ingest/scale authorization gate SoT now lives here. */
export {
  INGEST_SCALE_ENGINEERING_SLICE,
  INGEST_SCALE_GATE_RESOLUTION_STATUS,
  INGEST_SCALE_TRACK_STATE,
  INGEST_SCALE_ENFORCEMENT_ACTION,
  INGEST_SCALE_PRODUCT_BASELINE,
  INGEST_SCALE_SCHEMA_VERSION,
  INGEST_SCALE_ENG17_VERDICT,
  INGEST_SCALE_CRI00_DISPOSITION,
  CONTINUOUS_INGESTION_READY_FORBIDDEN,
  SCALE_VALIDATION_AUTHORIZED_FORBIDDEN,
  INGEST_SCALE_TRACKS,
  INGEST_SCALE_TRACK_META,
  INGEST_SCALE_REJECTED_INFERENCES,
  INGEST_SCALE_NON_CLAIMS,
  INGEST_SCALE_PACK_DOCUMENTS,
  INGEST_SCALE_EVIDENCE_PATH,
  INGEST_SCALE_CONTROLS_FILE,
  buildIngestScaleGateEvidence,
  ingestScaleGateDigest,
  readIngestScaleEvidenceFile,
  assertIngestScaleEvidenceConsistent,
  assertIngestScaleExecutionTreesPresent,
  assertIngestScaleExecutionTreesAbsent,
  parseIngestScaleApprovalCheckboxes,
} from "./ingest-scale-authorization-gate";
export type {
  IngestScaleTrackId,
  IngestScaleTrackEvidence,
  IngestScaleGateEvidence,
} from "./ingest-scale-authorization-gate";

/** B31 leaf extract — EXTERNAL_HOLD / FORBIDDEN scaffolding SoT now lives here. */
export {
  EXTERNAL_HOLD_ENGINEERING_SLICE,
  EXTERNAL_HOLD_SCAFFOLDING_STATUS,
  EXTERNAL_HOLD_SELF_CHECK,
  EXTERNAL_HOLD_BACKLOG_REF,
  EXTERNAL_HOLD_EVIDENCE_PATH,
  EXTERNAL_HOLD_PACK_DOCUMENTS,
  EXTERNAL_HOLD_RESIDUALS,
  EXTERNAL_HOLD_NON_CLAIMS,
  EXTERNAL_HOLD_FORBIDDEN_CLAIM_TOKENS,
  buildExternalHoldScaffoldingEvidence,
  externalHoldScaffoldingDigest,
  readExternalHoldScaffoldingEvidenceFile,
  assertExternalHoldPackDocumentsPresent,
  assertExternalHoldScaffoldingEvidenceConsistent,
} from "./external-hold-scaffolding";
export type {
  ExternalHoldClass,
  ExternalHoldResidual,
  ExternalHoldScaffoldingEvidence,
} from "./external-hold-scaffolding";

/** Shared-domain identity façades already hosted on cri. */
export {
  CRI_PARAMETER_IDENTITY_SCHEMA_VERSION,
  createAlgorithmFamilyRef,
  createAlgorithmRef,
  createParameterIdentityBundle,
  createParameterSetRef,
  hasParameterSetBinding,
} from "../../cri/parameter-identity";
export type {
  AlgorithmFamilyRef,
  AlgorithmRef,
  ParameterIdentityBundle,
  ParameterIdentityRef,
  ParameterSetRef,
} from "../../cri/parameter-identity";

export {
  CRI_HYBRID_COMPOSITION_SCHEMA_VERSION,
  createHybridComponentRef,
  createHybridCompositionRef,
  inferHybridCompositionKind,
  hybridLabelingImpliesAssurance,
  hybridComponentsImplyIndependence,
  hybridCompositionImpliesProductionCutover,
} from "../../cri/hybrid-composition";
export type {
  ClassicalComponentRisk,
  HybridComponentRef,
  HybridComponentRole,
  HybridCompositionKind,
  HybridCompositionRef,
} from "../../cri/hybrid-composition";

/** Applicability engine — preserve family≠parameter silent-applicable guards. */
export {
  assessApplicableEligibility,
  evaluateApplicability,
  assertNoSilentFamilyApplicable,
} from "../../cri/applicability";
export type {
  EvaluateApplicabilityInput,
  EvaluateApplicabilityResult,
} from "../../cri/applicability";

/**
 * Research ingest with quarantine/provenance defaults.
 * New sources remain QUARANTINED (cri/ingest SoT) — façade must not weaken that.
 */
export {
  ingestResearchSource,
  verifySourceIntegrity,
  extractClaims,
} from "../../cri/ingest";
export type {
  IngestResult,
  VerifySourceIntegrityResult,
  ExtractClaimsResult,
} from "../../cri/ingest";
