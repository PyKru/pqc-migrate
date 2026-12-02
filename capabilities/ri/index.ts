/**
 * CRI-RI capability façade (TX-P3-RI / CRI-TRANSFORM-01-B12 + B18–B23 leaves).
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
  CRI_RI_CAPABILITY_ID,
  CRI_RI_EXTRACTION,
  CRI_RI_LEAF_EXTRACT,
  CRI_RI_LEAF_EXTRACT_IDS,
  CRI_RI_LEAF_EXTRACT_OPERATOR_AUTH,
  CRI_RI_LEAF_EXTRACT_BROKER_CUSTODY,
  CRI_RI_LEAF_EXTRACT_CLASSIFICATION,
  CRI_RI_LEAF_EXTRACT_CONTROLLED_PILOT,
} from "./boundary";
export type {
  CriRiExtractionStatus,
  CriRiLeafExtractStatus,
  CriRiLeafExtractIdsStatus,
  CriRiLeafExtractOperatorAuthStatus,
  CriRiLeafExtractBrokerCustodyStatus,
  CriRiLeafExtractClassificationStatus,
  CriRiLeafExtractControlledPilotStatus,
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
