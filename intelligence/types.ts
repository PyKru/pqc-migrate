/**
 * Cryptographic Vulnerability Intelligence models (v1).
 * Research → claims → mapping → inventory match → exposure → recommendation.
 * Never conflates ingestion with scientific validation.
 */

export const INTELLIGENCE_SCHEMA_VERSION = "1.0.0" as const;
export const INTELLIGENCE_PACKAGE_VERSION = "0.1.0" as const;
export const KNOWLEDGE_BASE_VERSION = "kb-2026.11.0" as const;

export type ResearchSourceType =
  | "standards-advisory"
  | "government-guidance"
  | "academic-cryptanalysis"
  | "vulnerability-database"
  | "vendor-advisory"
  | "secondary-reporting"
  | "synthetic-lab";

export type ResearchPublicationType =
  | "original-research"
  | "standards-notice"
  | "security-advisory"
  | "cve"
  | "commentary"
  | "news"
  | "correction"
  | "retraction"
  | "synthetic";

export type SourceAuthenticity =
  | "ALLOWLISTED_LOCAL"
  | "ALLOWLISTED_REMOTE"
  | "UNVERIFIED"
  | "REJECTED";

export type FindingType =
  | "mathematical-cryptanalysis"
  | "practical-attack"
  | "implementation-vulnerability"
  | "side-channel"
  | "protocol-vulnerability"
  | "parameter-set-weakness"
  | "standards-deprecation"
  | "security-margin-reassessment"
  | "key-management-weakness"
  | "randomness-weakness"
  | "cryptographic-misuse"
  | "unknown";

export type ResearchFindingStatus =
  | "UNASSESSED"
  | "SOURCE_VERIFIED"
  | "CLAIM_EXTRACTED"
  | "INDEPENDENTLY_CORROBORATED"
  | "EXPERT_REVIEWED"
  | "SUPERSEDED"
  | "RETRACTED"
  | "DISPUTED";

export type RelationshipStrength =
  | "DIRECTLY_AFFECTS"
  | "MAY_AFFECT"
  | "SHARES_ASSUMPTION"
  | "IMPLEMENTATION_SPECIFIC"
  | "PROTOCOL_DEPENDENCY"
  | "NOT_APPLICABLE"
  | "UNKNOWN";

export type ExposureState =
  | "CONFIRMED_AFFECTED"
  | "POTENTIALLY_AFFECTED"
  | "NOT_AFFECTED_BY_THIS_FINDING"
  | "UNKNOWN"
  | "REQUIRES_EXPERT_REVIEW";

export type PriorityTier = "critical" | "high" | "medium" | "low" | "monitor" | "none";

export type RecommendationAction =
  | "upgrade-implementation"
  | "upgrade-dependency"
  | "change-parameter-set"
  | "replace-algorithm"
  | "disable-protocol-config"
  | "enable-approved-alternative"
  | "review-hybrid-construction"
  | "validate-provider-interop"
  | "reissue-certificates"
  | "update-key-management-policy"
  | "investigate-unknown-usage"
  | "obtain-expert-review"
  | "monitor-pending-research"
  | "no-immediate-change";

export interface ResearchSourceReference {
  sourceId: string;
  sourceType: ResearchSourceType;
  publicationType: ResearchPublicationType;
  title: string;
  urlOrPath: string;
  organizationOrAuthor: string;
  publicationDate?: string;
  lastUpdated?: string;
  retrievedAt: string;
  documentVersion?: string;
  contentSha256: string;
  authenticity: SourceAuthenticity;
  parserVersion: string;
  isSecondaryReporting: boolean;
  supersedes?: string[];
  supersededBy?: string[];
}

export interface AttackModel {
  classicalAttacker: boolean;
  quantumAttacker: boolean;
  passive: boolean;
  active: boolean;
  offline: boolean;
  online: boolean;
  asymptotic: boolean;
  concrete: boolean;
  demonstrated: boolean;
  complexityNotes: string[];
}

export interface ApplicabilityCondition {
  id: string;
  description: string;
  required: boolean;
  status: "satisfied" | "unsatisfied" | "unknown";
  evidence?: string;
}

export interface ConfidenceAssessment {
  level: "high" | "medium" | "low" | "unknown";
  rationale: string[];
  score?: number; // optional coarse 0..1 — not false precision
}

export interface PrimitiveReference {
  primitiveId: string;
  name: string;
  family: string;
  aliases: string[];
}

export interface AssumptionReference {
  assumptionId: string;
  name: string;
  description: string;
}

export interface ParameterSetReference {
  parameterSetId: string;
  primitiveId: string;
  name: string;
  securityCategory?: string;
}

export interface ImplementationReference {
  name: string;
  packageName?: string;
  versionRange?: string;
}

export interface ProtocolReference {
  name: string;
  versions?: string[];
}

/**
 * Which inventory cryptographic dimension a finding relationship applies to.
 * When set, matching uses only that property's evidence (SEM property discipline).
 */
export type InventoryCryptoProperty =
  | "negotiatedKeyExchange"
  | "certificatePublicKeyAlgorithm"
  | "certificateSignatureAlgorithm"
  | "negotiatedSignatureScheme"
  | "selectedKeyExchangeGroup"
  | "offeredKeyExchangeGroups"
  | "algorithm"
  | "parameterSet";

export interface FindingRelationship {
  strength: RelationshipStrength;
  targetKind: "assumption" | "primitive" | "parameter-set" | "implementation" | "protocol";
  targetId: string;
  rationale: string;
  evidenceRefs: string[];
  /**
   * Optional: constrain match to a single cryptographic inventory property.
   * Offered groups never satisfy negotiated/KEX findings even if unset —
   * they are excluded from default token sets.
   */
  inventoryProperty?: InventoryCryptoProperty;
}

export interface CryptographicFinding {
  id: string;
  title: string;
  summary: string;
  sourceReferences: ResearchSourceReference[];
  publicationDate?: string;
  lastUpdated?: string;
  findingType: FindingType;
  attackModel: AttackModel;
  securityImpact: string;
  relationships: FindingRelationship[];
  applicabilityConditions: ApplicabilityCondition[];
  status: ResearchFindingStatus;
  confidence: ConfidenceAssessment;
  knowledgeBaseVersion: string;
  synthetic: boolean;
  revisionOf?: string;
  revises?: string[];
}

export interface InventoryMatch {
  matchId: string;
  findingId: string;
  assetId: string;
  observationIds: string[];
  matchingRule: string;
  rationale: string;
  relationshipStrength: RelationshipStrength;
  matchedPrimitive?: string;
  matchedParameterSet?: string;
  matchedAssumption?: string;
  observationKind: string;
  detectionCategory?: string;
  environment?: string;
  confidence: ConfidenceAssessment;
  unresolvedQuestions: string[];
}

/**
 * Integrity lineage attached to exposure assessments (E2E-EXP-01).
 * Digest match ≠ source authenticity (PASS-ADV-15 boundary).
 */
export interface ExposureEvidenceTrustLineage {
  required: boolean;
  trusted: boolean;
  decisionConstraint:
    | "none"
    | "integrity-failure-blocks-decisive-state"
    | "integrity-unverified-blocks-decisive-state";
  artifactChecks: Array<{
    sourcePath: string;
    status: string;
    expectedSha256?: string;
    currentSha256?: string;
    detail: string;
    /** True when status came from authoritative re-hash, not a caller label. */
    authoritative?: boolean;
  }>;
  blockingReason?: string;
}

export interface ExposureAssessment {
  assessmentId: string;
  findingId: string;
  assetId: string;
  matchIds: string[];
  observationIds: string[];
  state: ExposureState;
  confidence: ConfidenceAssessment;
  supportingEvidence: string[];
  contradictingEvidence: string[];
  missingEvidence: string[];
  applicabilityNotes: string[];
  assessedAt: string;
  knowledgeBaseVersion: string;
  engineVersion: string;
  priorAssessmentId?: string;
  changeReason?: string;
  /** Artifact integrity lineage when passive evidence participates. */
  evidenceTrust?: ExposureEvidenceTrustLineage;
}

export interface MigrationRecommendation {
  id: string;
  findingId: string;
  assetId: string;
  exposureAssessmentId: string;
  action: RecommendationAction;
  rationale: string;
  priority: PriorityTier;
  confidence: ConfidenceAssessment;
  prerequisites: string[];
  verificationRequirements: string[];
  rollbackConsiderations: string[];
  status: "open" | "superseded" | "completed" | "rejected";
  supersedes?: string[];
}

export interface IntelligenceRunResult {
  kind: "pqc-migrate-cryptographic-intelligence";
  schemaVersion: typeof INTELLIGENCE_SCHEMA_VERSION;
  packageVersion: typeof INTELLIGENCE_PACKAGE_VERSION;
  knowledgeBaseVersion: typeof KNOWLEDGE_BASE_VERSION;
  runId: string;
  startedAt: string;
  finishedAt: string;
  findings: CryptographicFinding[];
  matches: InventoryMatch[];
  exposures: ExposureAssessment[];
  recommendations: MigrationRecommendation[];
  failures: Array<{ stage: string; code: string; message: string }>;
  limitations: string[];
  synthetic: boolean;
}
