/**
 * CRI-Assurance capability façade (TX-P6-ASR / CRI-TRANSFORM-01-B15 + B55–B66
 * leaves + B70–B74 multi-file directory extracts).
 *
 * Curated re-exports from existing `cvr/` SoT (+ shared assurance-boundary text),
 * plus extracted leaves hosted under this package. Intentionally **not** a
 * `export * from "../../cvr"` barrel.
 *
 * Preserves evidence-broker auth, reviewer identity/authorization surfaces, and
 * case state-machine guards. Does **not** provide APIs to rewrite historical
 * assurance verdicts or weaken CRI-00 / disclaimer text.
 */

export {
  CRI_TRANSFORM_ASSURANCE_EXTRACTION_SLICE,
  CRI_TRANSFORM_ASSURANCE_LEAF_ERRORS_SLICE,
  CRI_TRANSFORM_ASSURANCE_LEAF_IDS_SLICE,
  CRI_TRANSFORM_ASSURANCE_LEAF_STATE_MACHINE_SLICE,
  CRI_TRANSFORM_ASSURANCE_LEAF_TYPES_SLICE,
  CRI_TRANSFORM_ASSURANCE_LEAF_HISTORY_SLICE,
  CRI_TRANSFORM_ASSURANCE_LEAF_APPROVAL_BINDING_SLICE,
  CRI_TRANSFORM_ASSURANCE_LEAF_INVARIANTS_SLICE,
  CRI_TRANSFORM_ASSURANCE_LEAF_STORE_SLICE,
  CRI_TRANSFORM_ASSURANCE_LEAF_SERVICE_SLICE,
  CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_KICKOFF_GATE_SLICE,
  CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_RESIDUAL_DISPOSITION_SLICE,
  CRI_TRANSFORM_ASSURANCE_LEAF_PHASE3_AUTHORIZATION_SLICE,
  CRI_TRANSFORM_ASSURANCE_LEAF_ORGANIZATIONAL_EXPOSURE_SLICE,
  CRI_TRANSFORM_ASSURANCE_LEAF_EVIDENCE_BROKER_SLICE,
  CRI_TRANSFORM_ASSURANCE_LEAF_IDENTITY_SLICE,
  CRI_TRANSFORM_ASSURANCE_LEAF_EXPOSURE_SLICE,
  CRI_TRANSFORM_ASSURANCE_LEAF_RESEARCH_SLICE,
  CRI_ASSURANCE_CAPABILITY_ID,
  CRI_ASSURANCE_EXTRACTION,
  CRI_ASSURANCE_LEAF_EXTRACT_ERRORS,
  CRI_ASSURANCE_LEAF_EXTRACT_IDS,
  CRI_ASSURANCE_LEAF_EXTRACT_STATE_MACHINE,
  CRI_ASSURANCE_LEAF_EXTRACT_TYPES,
  CRI_ASSURANCE_LEAF_EXTRACT_HISTORY,
  CRI_ASSURANCE_LEAF_EXTRACT_APPROVAL_BINDING,
  CRI_ASSURANCE_LEAF_EXTRACT_INVARIANTS,
  CRI_ASSURANCE_LEAF_EXTRACT_STORE,
  CRI_ASSURANCE_LEAF_EXTRACT_SERVICE,
  CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_KICKOFF_GATE,
  CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_RESIDUAL_DISPOSITION,
  CRI_ASSURANCE_LEAF_EXTRACT_PHASE3_AUTHORIZATION,
  CRI_ASSURANCE_LEAF_EXTRACT_ORGANIZATIONAL_EXPOSURE,
  CRI_ASSURANCE_LEAF_EXTRACT_EVIDENCE_BROKER,
  CRI_ASSURANCE_LEAF_EXTRACT_IDENTITY,
  CRI_ASSURANCE_LEAF_EXTRACT_EXPOSURE,
  CRI_ASSURANCE_LEAF_EXTRACT_RESEARCH,
  assuranceFacadeWeakensEvidenceIsolation,
  assuranceFacadeWeakensIdentityAuth,
  assuranceFacadeRewritesVerdicts,
} from "./boundary";
export type {
  CriAssuranceExtractionStatus,
  CriAssuranceLeafExtractErrorsStatus,
  CriAssuranceLeafExtractIdsStatus,
  CriAssuranceLeafExtractStateMachineStatus,
  CriAssuranceLeafExtractTypesStatus,
  CriAssuranceLeafExtractHistoryStatus,
  CriAssuranceLeafExtractApprovalBindingStatus,
  CriAssuranceLeafExtractInvariantsStatus,
  CriAssuranceLeafExtractStoreStatus,
  CriAssuranceLeafExtractServiceStatus,
  CriAssuranceLeafExtractPhase3KickoffGateStatus,
  CriAssuranceLeafExtractPhase3ResidualDispositionStatus,
  CriAssuranceLeafExtractPhase3AuthorizationStatus,
  CriAssuranceLeafExtractOrganizationalExposureStatus,
  CriAssuranceLeafExtractEvidenceBrokerStatus,
  CriAssuranceLeafExtractIdentityStatus,
  CriAssuranceLeafExtractExposureStatus,
  CriAssuranceLeafExtractResearchStatus,
} from "./boundary";

/** B55 leaf extract — CVR domain error taxonomy (not a verdict rewrite). */
export { CvrDomainError } from "./errors";
export type { CvrErrorCode } from "./errors";

/** B56 leaf extract — stable CVR identifiers (not a verdict rewrite). */
export {
  deterministicToken,
  newCvrId,
  contentSha256,
  canonicalJson,
  digestCanonical,
} from "./ids";
export type { CvrIdKind } from "./ids";

/** B58 leaf extract — durable domain model types (not a verdict rewrite). */
export {
  CVR_DOMAIN_SCHEMA_VERSION,
  CVR_DOMAIN_PACKAGE_VERSION,
} from "./types";
export type {
  CvrCaseState,
  CvrExposureState,
  CvrId,
  CvrCaseAggregate,
  VulnerabilityResponseCase,
} from "./types";

/** Shared assurance-boundary SoT — byte-stable disclaimer (never weaken). */
export {
  ASSURANCE_BOUNDARY_CONTEXT,
  ASSURANCE_BOUNDARY_DISCLAIMER,
  ASSURANCE_BOUNDARY_FLAGS,
} from "../../shared/domain/evidence/assurance-boundary";

/**
 * B71 directory extract — evidence broker auth + content-addressed store
 * (isolation preserved; not a verdict rewrite).
 */
export {
  signBrokerRequest,
  verifyBrokerRequest,
  EvidenceBrokerClient,
  EvidenceObjectStore,
  sha256Hex,
} from "./evidence-broker";
export type {
  BrokerConfig,
  BrokerOp,
  BrokerRequest,
  BrokerResponse,
  EvidenceManifest,
  VerifiedSnapshot,
} from "./evidence-broker";

/**
 * B72 directory extract — reviewer identity / authorization (do not bypass).
 * Does not weaken identity/auth gates or rewrite verdicts.
 */
export {
  AUTHORIZATION_POLICY_VERSION,
  ReviewerAuthorizationService,
  ReviewAttestationService,
  buildReviewSubject,
  subjectDigest,
} from "./identity";
export type {
  CaseAuthorization,
  ReviewSubject,
  ReviewerRole,
  StableIdentity,
} from "./identity";

/** B57 leaf extract — case state machine transition guards (not verdict rewriting). */
export {
  CVR_CASE_STATES,
  canTransition,
  assertTransition,
  allowedTransitions,
  resolutionRequiresValidation,
} from "./state-machine";

/** B59 leaf extract — append-only decision history hash-chain (not a verdict rewrite). */
export {
  historyEntryDigestPreimage,
  appendHistoryEntry,
  verifyHistoryChain,
} from "./history";

/** B60 leaf extract — plan approval ↔ assessment binding (not a verdict rewrite). */
export {
  computePlanApprovalBinding,
  approvalBindingsEqual,
  isPlanApprovalBindingCurrent,
  invalidateStalePlanApprovals,
} from "./approval-binding";

/** B61 leaf extract — aggregate invariant checks (not a verdict rewrite). */
export {
  assertNoSupersessionCycles,
  assertStatePrerequisites,
  assertAggregateInvariants,
} from "./invariants";

/** B62 leaf extract — durable case store (not a verdict rewrite). */
export { CvrCaseStore } from "./store";
export type { CvrStoreManifest, PersistedCaseEnvelope } from "./store";

/** B63 leaf extract — durable case service / lifecycle (not a verdict rewrite). */
export { CvrCaseService, rejectCrossCaseAttach } from "./service";
export type { CreateCaseInput, IngestDisclosureInput } from "./service";

/**
 * B64 leaf extract — Phase 3 kickoff readiness / authorization-gate lock.
 * Kickoff readiness ≠ Phase 3 product authorization; does not emit
 * PHASE_3_AUTHORIZED or reopen holds.
 */
export {
  PHASE3_KICKOFF_ENGINEERING_SLICE,
  PHASE3_KICKOFF_READINESS_STATUS,
  PHASE3_IMPLEMENTATION_STATE,
  CRI01_PHASE3_READINESS_STATE,
  PHASE3_KICKOFF_ENFORCEMENT_ACTION,
  PHASE3_AUTHORIZED_FORBIDDEN,
  PHASE3_KICKOFF_NON_CLAIMS,
  buildPhase3KickoffGateEvidence,
  phase3KickoffGateDigest,
  assertPhase3KickoffEvidenceConsistent,
  assertPhase3ExecutionTreesAbsent,
  parsePhase3ApprovalCheckbox,
} from "./phase-3-kickoff-gate";
export type { Phase3KickoffGateEvidence } from "./phase-3-kickoff-gate";

/**
 * B65 leaf extract — Phase 3 residual disposition honesty lock (N-CRCR6-01…04).
 * Residual honesty ≠ Phase 3 product authorization; does not emit
 * PHASE_3_AUTHORIZED or reopen holds.
 */
export {
  PHASE3_RESIDUAL_DISPOSITION_SLICE,
  PHASE3_RESIDUAL_DISPOSITION_HONESTY_STATUS,
  PHASE3_RESIDUAL_DISPOSITION_RETENTION_STATUS,
  PHASE3_RESIDUAL_IDS,
  PHASE3_RESIDUAL_NON_CLAIMS,
  buildPhase3ResidualDispositionEvidence,
  phase3ResidualDispositionDigest,
  assertPhase3ResidualDispositionEvidenceConsistent,
} from "./phase-3-residual-disposition";
export type {
  Phase3ResidualId,
  Phase3ResidualDispositionEvidence,
} from "./phase-3-residual-disposition";

/**
 * B66 leaf extract — Phase 3 product authorization lock (existing SoT move).
 * Does not expand Phase 3 product scope beyond existing code, reopen CRI-00
 * EXTERNAL_HOLD, or invent ACCEPTED_RISK owners.
 */
export {
  PHASE3_AUTHORIZATION_STATUS,
  PHASE3_IMPLEMENTATION_STATUS,
  PHASE3_CRI00_TRACKING,
  PHASE3_ACCEPTED_RISK_COUNT,
  PHASE3_ORG_AUTHORITATIVE_CONFIRMED_STATE,
  PHASE3_AUTHORIZED_TRUST_CLASS,
  buildPhase3AuthorizationEvidence,
  phase3AuthorizationDigest,
  assertPhase3AuthorizationEvidenceConsistent,
} from "./phase-3-authorization";
export type { Phase3AuthorizationEvidence } from "./phase-3-authorization";

/**
 * B70 directory extract — organizational asset matching (multi-file).
 * Technical scope ≠ organizational exposure. Does not reopen CRI-00
 * EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or rewrite verdicts.
 */
export { matchOrganizationalAssets } from "./organizational-exposure";
export type {
  MatchOrgAssetsInput,
  OrgMatchQuality,
  OrgInventoryTrustLabel,
  OrgAssetInput,
  OrgAssetMatch,
  OrgMatchRunResult,
  ExposureAuthorityLabel,
  Phase3ExposureRecord,
} from "./organizational-exposure";

/**
 * B73 directory extract — exposure determination / risk prioritization /
 * pipeline (technical scope ≠ organizational exposure; not a hold reopen).
 */
export {
  decideExposureAuthority,
  assertOrgAuthoritativeConfirmedAllowed,
  determineExposures,
  prioritizeRisks,
  runPhase3ExposurePipeline,
} from "./exposure";
export type {
  ExposureAuthorityDecision,
  DetermineExposuresInput,
  DetermineExposuresResult,
  PrioritizeRisksInput,
  PrioritizeRisksResult,
  Phase3PipelineInput,
  Phase3PipelineResult,
} from "./exposure";

/**
 * B74 directory extract — research intelligence (ingest / integrity / extract /
 * normalize / assess / scope / pipeline). Does not weaken isolation/identity/
 * auth, rewrite verdicts, or reopen holds.
 */
export {
  ingestResearchArtifact,
  assertClaimArtifactIntact,
  runResearchPipeline,
  assessClaim,
  normalizeClaim,
  extractClaimsFromDisclosure,
  assessTechnicalScope,
} from "./research";
export type {
  IngestResearchOptions,
  IngestResearchResult,
  PipelineRunInput,
  PipelineRunResult,
} from "./research";
