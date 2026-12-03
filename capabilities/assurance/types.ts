/**
 * CRI-Assurance CVR durable domain model — SoT after
 * CRI-TRANSFORM-01-B58 leaf extract (TX-P6-ASR fourth reversible leaf).
 *
 * Extracted from `cvr/types.ts` (compatibility re-export retained at old
 * path). Type shapes + schema version constants only — does not weaken
 * evidence isolation / identity / auth, and does not rewrite assurance
 * verdicts. Holds unchanged.
 */

export const CVR_DOMAIN_SCHEMA_VERSION = "1.0.0" as const;
export const CVR_DOMAIN_PACKAGE_VERSION = "0.1.0" as const;

/** Case lifecycle states (Phase 1). */
export type CvrCaseState =
  | "INGESTED"
  | "UNDER_ASSESSMENT"
  | "AWAITING_EXPERT_REVIEW"
  | "EXPOSURE_ASSESSED"
  | "PLAN_READY"
  | "AWAITING_APPROVAL"
  | "APPROVED"
  | "IN_PROGRESS"
  | "VALIDATION_PENDING"
  | "PARTIALLY_RESOLVED"
  | "RESOLVED"
  | "CLOSED_WITH_RESIDUAL_RISK"
  | "REASSESSMENT_REQUIRED";

/** Reuse intelligence exposure vocabulary — do not invent a competing set. */
export type CvrExposureState =
  | "CONFIRMED_AFFECTED"
  | "POTENTIALLY_AFFECTED"
  | "NOT_AFFECTED_BY_THIS_FINDING"
  | "UNKNOWN"
  | "REQUIRES_EXPERT_REVIEW";

export type AuthenticityAssessment =
  | "ALLOWLISTED_LOCAL"
  | "ALLOWLISTED_REMOTE"
  | "UNVERIFIED"
  | "REJECTED"
  | "UNAVAILABLE_SOURCE"
  /** Phase 2 mapped authenticity (allowlisted + digest-bound). */
  | "AUTHENTICATED"
  | "AUTHENTICATION_FAILED"
  | "UNAVAILABLE"
  | "REQUIRES_REVIEW";

/** Phase 2 claim extraction origin — never elevate MODEL_ASSISTED to verified fact. */
export type ClaimExtractionOrigin =
  | "DIRECTLY_STATED"
  | "STRUCTURALLY_EXTRACTED"
  | "MODEL_ASSISTED"
  | "HUMAN_REVIEWED"
  | "UNKNOWN";

/** Nature of the cryptographic result — not a severity score. */
export type ClaimOutcomeCategory =
  | "THEORETICAL_CRYPTOANALYSIS"
  | "ASYMPTOTIC_RESULT"
  | "REDUCED_ROUND_RESULT"
  | "EXPERIMENTAL_RESULT"
  | "PRACTICAL_ATTACK_DEMONSTRATED"
  | "IMPLEMENTATION_SIDE_CHANNEL"
  | "PROTOCOL_LEVEL_WEAKNESS"
  | "PARAMETER_SET_SPECIFIC_RESULT"
  | "SECURITY_ASSUMPTION_CHALLENGE"
  | "UNSUPPORTED_OR_UNCLEAR_CLAIM";

export type TechnicalScopeConfidence =
  | "EXACT"
  | "BOUNDED"
  | "BROAD_THEORETICAL"
  | "UNKNOWN"
  | "REQUIRES_EXPERT_REVIEW";

/** Normalized primitive taxonomy — algorithm ≠ protocol operation. */
export type NormalizedPrimitiveCategory =
  | "RSA_KEY_TRANSPORT"
  | "RSA_SIGNATURES"
  | "ECDH"
  | "ECDSA"
  | "FINITE_FIELD_DH"
  | "CLASSICAL_KEM"
  | "POST_QUANTUM_KEM"
  | "CLASSICAL_SIGNATURE"
  | "POST_QUANTUM_SIGNATURE"
  | "HASH_FUNCTION"
  | "SYMMETRIC_ENCRYPTION"
  | "KEY_DERIVATION"
  | "HYBRID_CONSTRUCTION"
  | "UNKNOWN";

export type ExpertReviewState =
  | "NOT_REQUIRED"
  | "RECOMMENDED"
  | "REQUIRED"
  | "IN_PROGRESS"
  | "COMPLETED";

export type ResearchSourceCategory =
  | "nist"
  | "cisa"
  | "nsa"
  | "iacr"
  | "eprint"
  | "peer-reviewed"
  | "cve-nvd"
  | "vendor-advisory"
  | "responsible-disclosure"
  | "library-maintainer"
  | "synthetic-lab"
  | "other";

export type ScientificValidityDimension =
  | "unassessed"
  | "insufficient_evidence"
  | "theoretically_plausible"
  | "partially_substantiated"
  | "independently_corroborated"
  | "disputed"
  | "retracted"
  | "requires_expert_review";

export type ScopeRelationship =
  | "affected"
  | "potentially_affected"
  | "excluded_by_finding"
  | "unknown"
  | "requires_expert_review";

export type CorrectionStatus =
  | "none"
  | "corrected"
  | "retracted"
  | "superseded";

export type ApprovalStatus =
  | "none"
  | "pending"
  | "approved"
  | "rejected"
  | "invalidated";

export type ValidationOutcome =
  | "passed"
  | "failed"
  | "inconclusive"
  | "not_run";

export type ResidualExposureDisposition =
  | "none_identified"
  | "accepted"
  | "requires_further_research"
  | "partially_migrated"
  | "not_migrated"
  | "migration_failed"
  | "rollback_completed"
  | "validation_inconclusive";

/** Opaque stable ID — never regenerate for an existing record. */
export type CvrId = string;

export interface VulnerabilityDisclosure {
  disclosureId: CvrId;
  caseId: CvrId;
  sourceId: string;
  sourceType: string;
  sourceCategory?: ResearchSourceCategory;
  sourceUrl?: string;
  title: string;
  publisher: string;
  publishedAt?: string;
  retrievedAt: string;
  /** SHA-256 of exact ingested bytes (or empty when unavailable). */
  contentDigest: string;
  contentLocation?: string;
  contentType?: string;
  retrievalMethod?: string;
  sourceRevision?: string;
  ingestionWarnings?: string[];
  /** When source bytes are unavailable, authenticity must reflect that. */
  retrievalStatus: "retrieved" | "unavailable";
  provenance: string;
  authenticityAssessment: AuthenticityAssessment;
  supersedesDisclosureId?: CvrId;
  correctionStatus: CorrectionStatus;
  createdAt: string;
}

export interface CryptographicClaim {
  claimId: CvrId;
  caseId: CvrId;
  disclosureId: CvrId;
  claimType: string;
  primitive?: string;
  construction?: string;
  algorithmFamily?: string;
  parameterSet?: string;
  /** Explicit unknown when paper does not identify a parameter set. */
  parameterSetKnown?: boolean;
  securityAssumption?: string;
  protocolContext?: string;
  implementationScope?: string;
  implementationVersion?: string;
  attackModel?: string;
  attackComplexity?: string;
  successProbability?: string;
  experimentalConditions?: string;
  requiredResources?: string;
  attackerCapabilities?: string;
  claimedOutcome?: string;
  outcomeCategory?: ClaimOutcomeCategory;
  evidenceReferences: string[];
  /** Field → evidence reference bindings for traceability. */
  fieldEvidence?: Record<string, string[]>;
  extractionMethod: string;
  extractionOrigin?: ClaimExtractionOrigin;
  extractionConfidence?: "high" | "medium" | "low" | "unknown";
  expertReviewStatus: "not_required" | "pending" | "completed" | "deferred";
  expertReviewState?: ExpertReviewState;
  confidence: "high" | "medium" | "low" | "unknown";
  limitations: string[];
  counterevidence?: string[];
  claimVersion?: number;
  /** Optional link to intelligence finding id once Phase 2 integrates. */
  intelligenceFindingId?: string;
  createdAt: string;
  supersedesClaimId?: CvrId;
}

export interface ResearchAssessment {
  assessmentId: CvrId;
  caseId: CvrId;
  claimId: CvrId;
  claimVersion?: number;
  version: number;
  assessedAt: string;
  assessmentMethod?: string;
  technicalConclusion?: string;
  assessmentConfidence?: "high" | "medium" | "low" | "unknown";
  sourceAuthenticity: AuthenticityAssessment;
  researchProvenance: string;
  technicalSubstantiation: ScientificValidityDimension;
  peerReviewOrPublicationStatus: string;
  independentReproduction: ScientificValidityDimension;
  replicationStatus?:
    | "unassessed"
    | "not_attempted"
    | "succeeded"
    | "failed"
    | "partial";
  attackModelClarity: string;
  complexityAssumptions: string;
  practicalFeasibility: ScientificValidityDimension;
  implementationSpecificity: string;
  knownLimitations: string[];
  correctionsOrDisputes: string[];
  counterevidence?: string[];
  expertReviewState?: ExpertReviewState;
  sourceArtifactReferences?: string[];
  stale?: boolean;
  supersedesAssessmentId?: CvrId;
  notes: string[];
}

export interface CryptographicScope {
  scopeId: CvrId;
  caseId: CvrId;
  claimId: CvrId;
  assessmentId?: CvrId;
  primitive?: string;
  construction?: string;
  algorithmVariant?: string;
  parameterSet?: string;
  securityAssumption?: string;
  securityLevel?: string;
  roundCount?: string;
  protocol?: string;
  implementation?: string;
  implementationVersion?: string;
  configuration?: string;
  operatingEnvironment?: string;
  attackModel?: string;
  resourceAssumptions?: string[];
  relationship: ScopeRelationship;
  scopeConfidence?: TechnicalScopeConfidence;
  explicitlyOutOfScope?: string[];
  unknownAspects?: string[];
  evidenceNotes: string[];
  evidenceReferences?: string[];
  stale?: boolean;
  createdAt: string;
}

export interface ExposureAssessment {
  exposureAssessmentId: CvrId;
  caseId: CvrId;
  claimId: CvrId;
  assetId: string;
  findingScopeId?: CvrId;
  matchingEvidenceIds: string[];
  /** References only — integrity verification lives in evidence-trust. */
  integrityVerificationReferences: string[];
  /** References only — custody verification lives in INV-CUST. */
  custodyReferences: string[];
  exposureState: CvrExposureState;
  confidence: "high" | "medium" | "low" | "unknown";
  rationale: string[];
  assessedAt: string;
  assessmentVersion: number;
  supersedesAssessmentId?: CvrId;
  /** Optional link to intelligence ExposureAssessment.assessmentId. */
  intelligenceAssessmentId?: string;
}

export interface RiskAssessment {
  riskAssessmentId: CvrId;
  caseId: CvrId;
  exposureAssessmentId: CvrId;
  version: number;
  assessedAt: string;
  /** Explicit dimensions — no unexplained numeric magic in Phase 1. */
  dimensions: {
    exposureCertainty: string;
    assetCriticality: string;
    internetAccessibility: string;
    dataSensitivity: string;
    dataRetentionHorizon: string;
    keyOrSignatureLifetime: string;
    attackerCapabilityAssumptions: string;
    exploitFeasibility: string;
    compensatingControls: string;
    migrationDifficulty: string;
    operationalDisruption: string;
    regulatoryOrContractualImpact?: string;
  };
  priorityTier: "critical" | "high" | "medium" | "low" | "monitor" | "none";
  explanation: string[];
  inputReferences: string[];
  supersedesRiskAssessmentId?: CvrId;
}

export interface MigrationRecommendation {
  recommendationId: CvrId;
  caseId: CvrId;
  assetId: string;
  claimId: CvrId;
  currentCryptographicConfiguration: string;
  targetCryptographicConfiguration: string;
  migrationStrategy: string;
  hybridStrategy?: string;
  compatibilityRequirements: string[];
  downgradeConsiderations: string[];
  performanceConsiderations: string[];
  keyManagementRequirements: string[];
  rollbackStrategy: string;
  validationRequirements: string[];
  residualRisks: string[];
  rationale: string[];
  createdAt: string;
  supersedesRecommendationId?: CvrId;
  /** Optional link to intelligence recommendation id. */
  intelligenceRecommendationId?: string;
}

/**
 * Immutable snapshot of plan + assessment version IDs authorized at approval time.
 * Approval is invalidated when the live binding set diverges.
 */
export interface PlanApprovalBinding {
  planId: CvrId;
  planVersion: number;
  researchAssessmentIds: CvrId[];
  exposureAssessmentIds: CvrId[];
  riskAssessmentIds: CvrId[];
  recommendationIds: CvrId[];
}

export interface ResponsePlan {
  responsePlanId: CvrId;
  caseId: CvrId;
  disclosureId: CvrId;
  claimIds: CvrId[];
  affectedAssetIds: string[];
  recommendationIds: CvrId[];
  planVersion: number;
  createdAt: string;
  approvalStatus: ApprovalStatus;
  approvalEvidence?: string;
  approvedAt?: string;
  /** Set when approvalStatus becomes approved; cleared/ignored when invalidated. */
  approvalBinding?: PlanApprovalBinding;
  supersedesPlanId?: CvrId;
  residualRisks: string[];
}

export interface ResponseOperation {
  operationId: CvrId;
  caseId: CvrId;
  disclosureId: CvrId;
  claimId: CvrId;
  exposureAssessmentId: CvrId;
  responsePlanId: CvrId;
  recommendationId: CvrId;
  assetId: string;
  /** Reference to migration-assurance run/store — not a second executor. */
  assuranceRunReference?: string;
  verificationId?: CvrId;
  createdAt: string;
  status: "planned" | "authorized" | "in_progress" | "completed" | "failed" | "rolled_back";
}

export interface ValidationResult {
  validationId: CvrId;
  caseId: CvrId;
  operationId: CvrId;
  assetId: string;
  expectedCryptographicState: string;
  observedCryptographicState: string;
  evidenceReferences: string[];
  artifactIntegrityReferences: string[];
  verificationMethod: string;
  verifiedAt: string;
  outcome: ValidationOutcome;
  residualExposure: ResidualExposureDisposition;
  limitations: string[];
  reassessmentRequired: boolean;
}

export interface ResidualRiskAcceptance {
  acceptedAt: string;
  acceptedBy: string;
  rationale: string;
  /** Must reference a currently approved plan in this case. */
  planId: CvrId;
  /** Must match the plan's planVersion at acceptance. */
  planVersion: number;
  /** Must equal the plan's approvalBinding at acceptance and at closure. */
  approvalBinding: PlanApprovalBinding;
}

export interface DecisionHistoryEntry {
  entryId: CvrId;
  caseId: CvrId;
  /** Monotonic per-case sequence (1-based), bound into entryDigest. */
  sequence: number;
  recordedAt: string;
  kind:
    | "case_created"
    | "state_transition"
    | "disclosure_added"
    | "claim_added"
    | "research_assessment_added"
    | "scope_added"
    | "exposure_assessment_added"
    | "risk_assessment_added"
    | "recommendation_added"
    | "plan_added"
    | "plan_approval_changed"
    | "operation_added"
    | "validation_added"
    | "entity_superseded"
    | "residual_risk_accepted";
  summary: string;
  /** Canonical JSON payload digest for tamper-evident history. */
  payloadDigest: string;
  /** Previous history tip digest (hash chain). */
  prevEntryDigest?: string;
  /**
   * Digest over caseId|sequence|entryId|recordedAt|kind|summary|payloadDigest|prevEntryDigest.
   * Tamper-evident within the store trust boundary — not an independent trust anchor.
   */
  entryDigest: string;
  payload: Record<string, unknown>;
}

export interface VulnerabilityResponseCase {
  caseId: CvrId;
  schemaVersion: typeof CVR_DOMAIN_SCHEMA_VERSION;
  packageVersion: typeof CVR_DOMAIN_PACKAGE_VERSION;
  createdAt: string;
  updatedAt: string;
  state: CvrCaseState;
  label: string;
  synthetic: boolean;
  primaryDisclosureId?: CvrId;
  disclosureIds: CvrId[];
  claimIds: CvrId[];
  researchAssessmentIds: CvrId[];
  scopeIds: CvrId[];
  exposureAssessmentIds: CvrId[];
  riskAssessmentIds: CvrId[];
  recommendationIds: CvrId[];
  responsePlanIds: CvrId[];
  operationIds: CvrId[];
  validationIds: CvrId[];
  /** Required before CLOSED_WITH_RESIDUAL_RISK. */
  residualRiskAcceptance?: ResidualRiskAcceptance;
  /** Assurance / INV-CUST boundary notices — not elevated by case creation. */
  assuranceBoundaryNotes: string[];
}

/** Full durable aggregate for one case. */
export interface CvrCaseAggregate {
  case: VulnerabilityResponseCase;
  disclosures: Record<CvrId, VulnerabilityDisclosure>;
  claims: Record<CvrId, CryptographicClaim>;
  researchAssessments: Record<CvrId, ResearchAssessment>;
  scopes: Record<CvrId, CryptographicScope>;
  exposures: Record<CvrId, ExposureAssessment>;
  risks: Record<CvrId, RiskAssessment>;
  recommendations: Record<CvrId, MigrationRecommendation>;
  plans: Record<CvrId, ResponsePlan>;
  operations: Record<CvrId, ResponseOperation>;
  validations: Record<CvrId, ValidationResult>;
  history: DecisionHistoryEntry[];
}
