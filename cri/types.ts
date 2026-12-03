/**
 * CRI shared research model — versioned entities for CRI-01/CRI-02 vertical slice.
 * OrganizationalApplicability / Phase 3 fields are intentionally absent.
 */

export const CRI_SRM_SCHEMA_VERSION = "cri-srm-1.6.0" as const;
export const CRI_ENGINEERING_SLICE = "CRI-ENGINEERING-15" as const;
/** Parent authorization for this slice. */
export const CRI_PARENT_AUTHORIZATION = "CRI-ENGINEERING-01" as const;

/** Top-level mathematical foundation class codes (CRI-01 taxonomy). */
export type FoundationClassCode =
  | "IF"
  | "FF_DL"
  | "EC_DL"
  | "LATTICE"
  | "CODE"
  | "MQ"
  | "HASH"
  | "ISOGENY"
  | "SYM"
  | "OTHER";

export type TrustClass =
  | "UNTRUSTED"
  | "QUARANTINED"
  | "INTEGRITY_VERIFIED"
  | "INTEGRITY_FAILED"
  | "REVIEW_ATTESTED";

export type EvidenceClass =
  | "EV_PRIMARY_PAPER"
  | "EV_AUTHOR_DISCLOSURE"
  | "EV_INDEP_ANALYSIS"
  | "EV_REPRODUCTION"
  | "EV_BENCHMARK"
  | "EV_RESOURCE_ESTIMATE"
  | "EV_PARAM_EVAL"
  | "EV_CONTRADICTION"
  | "EV_RETRACTION"
  | "EV_COMMENTARY";

export type EvidenceLinkKind =
  | "SUPPORTS"
  | "CONTRADICTS"
  | "REPRODUCES"
  | "RETRACTS"
  | "COMMENTS_ON";

/** Orthogonal claim / assessment dimensions — never auto-promoted across categories. */
export type ClaimDimensionCode =
  | "DIM_MATHEMATICAL_RESULT"
  | "DIM_ASYMPTOTIC"
  | "DIM_CLASSICAL_RESOURCES"
  | "DIM_QUANTUM_RESOURCES"
  | "DIM_EXPERIMENTAL"
  | "DIM_PRACTICAL";

export type EpistemicState =
  | "UNKNOWN"
  | "ASSERTED_UNVERIFIED"
  | "CONDITIONALLY_ASSERTED"
  | "DISPUTED"
  | "INDEPENDENTLY_SUPPORTED"
  | "REFUTED"
  | "RETRACTED"
  | "NOT_APPLICABLE"
  | "INSUFFICIENT"
  | "OUT_OF_SCOPE";

/**
 * Claim→parameter→asset match outcomes required by CRI-ENGINEERING-01.
 * Lifecycle INVALIDATED is tracked separately on records.
 */
export type ApplicabilityVerdict =
  | "APPLICABLE"
  | "PARTIALLY_APPLICABLE"
  | "NOT_APPLICABLE"
  | "INSUFFICIENT_EVIDENCE"
  | "CONFLICTING_EVIDENCE";

export type MatchQuality =
  | "EXACT"
  | "PARTIAL_PARAMS"
  | "FAMILY_ONLY"
  | "NONE"
  | "UNKNOWN";

export type StructureClass =
  | "STRUCTURED_LATTICE"
  | "UNSTRUCTURED_LATTICE"
  | "CODE_BASED"
  | "HASH_BASED"
  | "MULTIVARIATE"
  | "ISogeny"
  | "OTHER"
  | "UNKNOWN";

export type AssertionKind =
  | "SOURCE_ASSERTION"
  | "INDEPENDENTLY_VERIFIED_FACT";

export type RecordLifecycle =
  | "ACTIVE"
  | "SUPERSEDED"
  | "INVALIDATED"
  | "RETRACTED_DEPENDENT";

export interface MathematicalFoundation {
  id: string;
  version: number;
  name: string;
  /** Taxonomy class code — required for ENG-06+ foundation analysis. */
  classCode: FoundationClassCode;
  description?: string;
}

/** Algebraic / structural parameters bound to a foundation (CRI-01). */
export interface AlgebraicStructure {
  id: string;
  version: number;
  name: string;
  foundationId: string;
  structureClass: StructureClass;
  ringDegree?: number;
  moduleRank?: number;
  modulusQ?: string;
  fieldDescriptor?: string;
  notes?: string[];
}

export interface MathematicalProblem {
  id: string;
  version: number;
  foundationId: string;
  problemFamilyId: string;
  name: string;
  description?: string;
}

export interface ProblemFamily {
  id: string;
  version: number;
  foundationId: string;
  name: string;
  aliases?: string[];
}

export interface SecurityAssumption {
  id: string;
  version: number;
  name: string;
  problemFamilyId: string;
  attackModelId?: string;
  notes?: string[];
}

export interface AlgorithmFamily {
  id: string;
  version: number;
  name: string;
  foundationId: string;
  problemFamilyId: string;
  constructionKind?: string;
}

export interface Algorithm {
  id: string;
  version: number;
  algorithmFamilyId: string;
  name: string;
  notes?: string[];
}

/** CRI-ENGINEERING-02 canonical name — same entity as Algorithm. */
export type AlgorithmVariant = Algorithm;

export interface ParameterSet {
  id: string;
  version: number;
  algorithmFamilyId: string;
  algorithmId?: string;
  publishedName: string;
  paramTupleHash: string;
  structureClass: StructureClass;
  problemFamilyId: string;
  algebraicStructureId?: string;
  ringDegree?: number;
  moduleRank?: number;
  modulusQ?: string;
  errorDistribution?: Record<string, unknown>;
  supersededById?: string;
  lifecycle: RecordLifecycle;
  createdAt: string;
}

export interface AttackModel {
  id: string;
  version: number;
  name: string;
  classical: boolean;
  quantum: boolean;
  asymptotic: boolean;
  concrete: boolean;
  online: boolean;
  offline: boolean;
  assumptions: string[];
}

export interface ResearchSource {
  id: string;
  version: number;
  title: string;
  publisher?: string;
  publishedAt?: string;
  sourceUri?: string;
  contentDigest: string;
  contentType: string;
  artifactRelPath?: string;
  trustClass: TrustClass;
  evidenceClass: EvidenceClass;
  provenance: {
    /**
     * `evidence-broker-custody` is the structured marker method
     * (L-CRCR3-02 / N-CRCR7-02). Soft `/broker/i` substrings are not accepted;
     * paired note must be broker-shaped `brokerEvidenceId=evd-[hex32]`.
     * N-CRCR7-A1: INTEGRITY_VERIFIED also requires live-broker custody receipt
     * notes (`brokerCustodyReceipt=v1:…`) verifiable under CVR_BROKER_TOKEN.
     */
    retrievalMethod:
      | "local-file"
      | "fixture"
      | "unavailable"
      | "evidence-broker-custody";
    ingestedAt: string;
    notes?: string[];
  };
  retracted: boolean;
  integrityFailed: boolean;
  lifecycle: RecordLifecycle;
}

export interface ClaimDimensionRecord {
  id: string;
  code: ClaimDimensionCode;
  epistemicState: EpistemicState;
  assertionKind: AssertionKind;
  value?: string | null;
  assumptions?: string[];
  limitations?: string[];
  evidenceIds: string[];
}

export interface ResearchClaim {
  id: string;
  version: number;
  sourceId: string;
  title: string;
  summary: string;
  algorithmFamilyId?: string;
  problemFamilyId?: string;
  /** Exact parameter sets named by the claim (empty ⇒ family/unknown scope). */
  parameterSetIds: string[];
  attackModelId?: string;
  dimensions: ClaimDimensionRecord[];
  lifecycle: RecordLifecycle;
  createdAt: string;
  /**
   * Deterministic digest of decision-relevant claim content (ENG-12).
   * Presentation fields (title/summary) are excluded.
   */
  contentDigest?: string;
  /** Monotonic decision-content version; bumps only on decision-relevant edits. */
  contentVersion?: number;
  updatedAt?: string;
}

export interface EvidenceItem {
  id: string;
  version: number;
  sourceId: string;
  evidenceClass: EvidenceClass;
  trustClass: TrustClass;
  summary: string;
  claimId?: string;
  lifecycle: RecordLifecycle;
  createdAt: string;
}

/** CRI-ENGINEERING-02 canonical name — same entity as EvidenceItem. */
export type EvidenceRecord = EvidenceItem;

export interface EvidenceLink {
  id: string;
  fromEvidenceId: string;
  toClaimId: string;
  kind: EvidenceLinkKind;
  createdAt: string;
  active: boolean;
}

export interface ComplexityResult {
  id: string;
  claimId: string;
  attackModelId: string;
  asymptoticClass?: string;
  /** Classical security-bit / cost class when stated (never inferred). */
  classicalCostClass?: string;
  /** Quantum cost class when stated (never inferred). */
  quantumCostClass?: string;
  reductionKind?: string;
  concrete: boolean;
  asymptotic: boolean;
  epistemicState: EpistemicState;
  notes?: string[];
  /** Optional link to first-class resource assumptions (ENG-08). */
  resourceAssumptionsId?: string;
}

/**
 * Structured PS ↔ AlgebraicStructure classification outcome (ENG-08 / L-FA1).
 * Authoritative numeric/structural fields live on ParameterSet and AlgebraicStructure;
 * this outcome never invents equivalences between distinct problem families.
 */
export type ClassificationConsistencyOutcome =
  | "CONSISTENT"
  | "CONTRADICTORY"
  | "INSUFFICIENT_INFORMATION"
  | "UNSUPPORTED_CLASSIFICATION";

/** Persisted CRI-01 mathematical-foundation analysis dossier. */
export interface FoundationAnalysis {
  id: string;
  subjectKind: "parameterSet" | "algorithmFamily" | "claim";
  subjectId: string;
  foundationId?: string;
  foundationClassCode?: FoundationClassCode;
  problemFamilyId?: string;
  algebraicStructureId?: string;
  securityAssumptionIds: string[];
  structureClass?: StructureClass;
  /** Explicit discrimination checks performed (e.g. structured vs unstructured). */
  discriminations: string[];
  /** Construction → assumption → family → foundation chain (readable). */
  mappingChain: string[];
  gaps: string[];
  warnings: string[];
  /** ENG-08: structured consistency between PS and AlgebraicStructure. */
  consistencyOutcome: ClassificationConsistencyOutcome;
  consistencyRationale: string[];
  /** When true, must not silently support trusted APPLICABLE conclusions. */
  blocksTrustedConclusions: boolean;
  /** Prior analysis id superseded by a correction (append-only). */
  supersedesAnalysisId?: string;
  createdAt: string;
}

export type ComplexityComparability =
  | "SAME_ATTACK_MODEL"
  | "INCOMPARABLE_CLASSICAL_VS_QUANTUM"
  | "INCOMPARABLE_ASYMPTOTIC_VS_CONCRETE"
  | "INCOMPARABLE_RESOURCE_ASSUMPTIONS"
  | "CONFLICTING_ESTIMATES"
  | "INSUFFICIENT_DATA";

export type ExecutionModel = "CLASSICAL" | "QUANTUM" | "HYBRID" | "UNKNOWN";
export type QubitKind = "LOGICAL" | "PHYSICAL" | "UNSPECIFIED" | "UNKNOWN";
export type ParallelizationModel =
  | "SERIAL"
  | "EMBARRASSINGLY_PARALLEL"
  | "LIMITED_PARALLEL"
  | "UNKNOWN";
export type CircuitModel =
  | "GATE_MODEL_ABSTRACT"
  | "SURFACE_CODE"
  | "UNSPECIFIED"
  | "NOT_APPLICABLE"
  | "UNKNOWN";

export type ResourceUncertainty = "LOW" | "MEDIUM" | "HIGH" | "UNKNOWN";

/** Typed resource quantity — missing value stays unknown (no optimistic defaults). */
export interface ResourceQuantity {
  value?: string;
  unit?: string;
  unknown?: boolean;
}

/**
 * First-class attack resource assumptions (ENG-08 / L-CX1).
 * Versioned; absent fields remain UNKNOWN — never optimistic defaults.
 */
export interface AttackResourceAssumptions {
  id: string;
  version: 1;
  claimId: string;
  attackModelId: string;
  executionModel: ExecutionModel;
  hardwareArchitecture?: string;
  hardwareAssumptions: string[];
  circuitModel: CircuitModel;
  circuitAssumptions: string[];
  gateAssumptions: string[];
  qubitKind: QubitKind;
  logicalQubits?: ResourceQuantity;
  physicalQubits?: ResourceQuantity;
  parallelizationModel: ParallelizationModel;
  parallelizationDegree?: ResourceQuantity;
  memory?: ResourceQuantity;
  time?: ResourceQuantity;
  operationCount?: ResourceQuantity;
  errorCorrectionAssumptions: string[];
  overheadAssumptions: string[];
  uncertaintyClass: ResourceUncertainty;
  provenanceNotes: string[];
  epistemicState: EpistemicState;
  lifecycle: RecordLifecycle;
  createdAt: string;
  supersededById?: string;
}

/** Persisted CRI-02 attack-complexity analysis dossier. */
export interface AttackComplexityAnalysis {
  id: string;
  claimId: string;
  attackModelIds: string[];
  asymptoticSummary?: string;
  classicalSummary?: string;
  quantumSummary?: string;
  favorableAssumptions: string[];
  conflicts: string[];
  refusedComparisons: string[];
  comparability: ComplexityComparability[];
  overallEpistemicState: EpistemicState;
  summary: string;
  complexityResultIds: string[];
  resourceEstimateIds: string[];
  /** ENG-08: first-class assumption dossier ids. */
  resourceAssumptionIds: string[];
  /** Human-readable assumption fingerprints used for incomparability. */
  resourceAssumptionSummaries: string[];
  lifecycle: RecordLifecycle;
  createdAt: string;
}

export interface ResourceEstimate {
  id: string;
  claimId: string;
  attackModelId: string;
  classical?: {
    time?: string;
    memory?: string;
    uncertaintyClass: ResourceUncertainty;
  };
  quantum?: {
    qubits?: string;
    gates?: string;
    depth?: string;
    uncertaintyClass: ResourceUncertainty;
    favorableAssumptions?: string[];
  };
  /** ENG-08 first-class assumptions bound to this estimate. */
  resourceAssumptionsId?: string;
  epistemicState: EpistemicState;
  notes?: string[];
  lifecycle?: RecordLifecycle;
  supersededById?: string;
}

export interface ExperimentalDemonstration {
  id: string;
  claimId: string;
  parameterSetIds: string[];
  demonstrated: boolean;
  epistemicState: EpistemicState;
  summary: string;
}

export interface PracticalityAssessment {
  id: string;
  claimId: string;
  epistemicState: EpistemicState;
  /** Never auto-set from asymptotic/theoretical dimensions alone. */
  practicalExploitability: boolean | null;
  rationale: string;
  derivedFromDimensionCodes: ClaimDimensionCode[];
}

export interface ApplicabilityDetermination {
  id: string;
  version: number;
  claimId: string;
  parameterSetId: string;
  attackModelId?: string;
  assetId?: string;
  matchQuality: MatchQuality;
  verdict: ApplicabilityVerdict;
  lifecycle: RecordLifecycle;
  rationale: string[];
  dependentEvidenceIds: string[];
  createdAt: string;
  invalidatedAt?: string;
  invalidationReason?: string;
}

/** CRI-ENGINEERING-02 canonical name — same entity as ApplicabilityDetermination. */
export type ApplicabilityConclusion = ApplicabilityDetermination;

/**
 * First-class attack assessment aggregate — dimensions remain orthogonal;
 * never treat as interchangeable severity levels.
 */
export interface AttackAssessment {
  id: string;
  version: number;
  claimId: string;
  attackModelId: string;
  mathematicalResult?: { epistemicState: EpistemicState; value: string };
  asymptoticComplexity?: { epistemicState: EpistemicState; value: string };
  classicalResources?: {
    epistemicState: EpistemicState;
    time?: string;
    memory?: string;
    uncertaintyClass: "LOW" | "MEDIUM" | "HIGH" | "UNKNOWN";
  };
  quantumResources?: {
    epistemicState: EpistemicState;
    qubits?: string;
    gates?: string;
    depth?: string;
    uncertaintyClass: "LOW" | "MEDIUM" | "HIGH" | "UNKNOWN";
    favorableAssumptions: string[];
  };
  experimentalDemonstration?: {
    epistemicState: EpistemicState;
    demonstrated: boolean;
    summary: string;
  };
  practicalExploitability?: {
    epistemicState: EpistemicState;
    practical: boolean | null;
    rationale: string;
  };
  refusedPromotions: string[];
  complexityResultId?: string;
  resourceEstimateId?: string;
  experimentId?: string;
  practicalityId?: string;
  createdAt: string;
}

export interface InventoryBinding {
  id: string;
  parameterSetId: string;
  assetId: string;
  assetLabel?: string;
  matchQuality: MatchQuality;
  lifecycle: RecordLifecycle;
  createdAt: string;
}

export interface CorrectionEvent {
  id: string;
  kind:
    | "retract"
    | "correct"
    | "integrity_failure"
    | "parameter_change"
    | "classification_correction"
    | "resource_estimate_change"
    | "claim_content_correction";
  sourceId?: string;
  evidenceId?: string;
  claimId?: string;
  parameterSetId?: string;
  summary: string;
  createdAt: string;
  invalidatedApplicabilityIds: string[];
}

export interface LifecycleEvent {
  id: string;
  at: string;
  kind: string;
  summary: string;
  refs?: Record<string, string>;
}

export interface CriStoreSnapshot {
  schemaVersion: typeof CRI_SRM_SCHEMA_VERSION;
  engineeringSlice: typeof CRI_ENGINEERING_SLICE;
  parentAuthorization?: typeof CRI_PARENT_AUTHORIZATION;
  updatedAt: string;
  foundations: Record<string, MathematicalFoundation>;
  algebraicStructures: Record<string, AlgebraicStructure>;
  problemFamilies: Record<string, ProblemFamily>;
  problems: Record<string, MathematicalProblem>;
  assumptions: Record<string, SecurityAssumption>;
  algorithmFamilies: Record<string, AlgorithmFamily>;
  algorithms: Record<string, Algorithm>;
  parameterSets: Record<string, ParameterSet>;
  attackModels: Record<string, AttackModel>;
  sources: Record<string, ResearchSource>;
  claims: Record<string, ResearchClaim>;
  evidence: Record<string, EvidenceItem>;
  evidenceLinks: Record<string, EvidenceLink>;
  complexityResults: Record<string, ComplexityResult>;
  resourceEstimates: Record<string, ResourceEstimate>;
  resourceAssumptions: Record<string, AttackResourceAssumptions>;
  experiments: Record<string, ExperimentalDemonstration>;
  practicality: Record<string, PracticalityAssessment>;
  attackAssessments: Record<string, AttackAssessment>;
  foundationAnalyses: Record<string, FoundationAnalysis>;
  complexityAnalyses: Record<string, AttackComplexityAnalysis>;
  applicability: Record<string, ApplicabilityDetermination>;
  bindings: Record<string, InventoryBinding>;
  impactRuns: Record<string, ImpactAssessmentRun>;
  impactRecords: Record<string, AssetImpactRecord>;
  /** ENG-15 operational reconciliation runs (append-friendly). */
  reconciliationRuns?: Record<string, ReconciliationRun>;
  /** Per-scope freshness watermarks — advance only on successful complete runs. */
  freshnessWatermarks?: Record<string, FreshnessWatermark>;
  /** Exclusive in-progress reconciliation lock. */
  reconciliationLock?: ReconciliationLock | null;
  /** Monotonic sequence allocator for reconciliation concurrency. */
  reconciliationSequence?: number;
  /**
   * OPS-HARDEN optional overlay — cadence acks / monitor state.
   * Additive; does not bump cri-srm schema version.
   */
  opsMonitoring?: OpsMonitoringState;
  /**
   * CRI-OPS-02 continuous-ingest cycle ledger (additive overlay).
   * Never carries CONTINUOUS_INGESTION_READY; failed/partial cycles do not
   * advance freshness watermarks (only COMPLETED reconcile runs may).
   */
  continuousIngestCycles?: Record<string, ContinuousIngestCycleRun>;

  /**
   * CRI-03/04/05 analysis bags — additive overlays; full entity shapes live in
   * analysis modules. Optional so pre-CRI-03 stores remain loadable.
   */
  diversityAnalyses?: Record<string, { id: string }>;
  hybridAssuranceAnalyses?: Record<string, { id: string }>;
  agilityAnalyses?: Record<string, { id: string }>;
  corrections: Record<string, CorrectionEvent>;
  history: LifecycleEvent[];
}

/** Operator cadence floor acknowledgment (ENG-17 daily note productized). */
export interface OpsCadenceAck {
  id: string;
  at: string;
  actor: string;
  kind: "NO_MUTATION_ACK";
  note: string;
  /** Freshness authoritativeCurrent observed when ack was recorded. */
  authoritativeCurrentAtAck: boolean;
}

export interface OpsMonitoringState {
  /** Cadence floor in ms (default 24h pilot operating day). */
  cadenceFloorMs: number;
  noMutationAcks?: OpsCadenceAck[];
  lastCadenceCheckAt?: string;
  lastCadenceVerdict?: string;
}

export interface IngestSourceInput {
  artifactPath: string;
  title: string;
  publisher?: string;
  publishedAt?: string;
  sourceUri?: string;
  evidenceClass?: EvidenceClass;
  contentType?: string;
  seed?: string;
}

export interface ExtractedClaimInput {
  title: string;
  summary: string;
  algorithmFamilyId?: string;
  problemFamilyId?: string;
  parameterSetIds?: string[];
  attackModelId?: string;
  dimensions?: Array<{
    code: ClaimDimensionCode;
    epistemicState: EpistemicState;
    assertionKind?: AssertionKind;
    value?: string | null;
    assumptions?: string[];
    limitations?: string[];
  }>;
  seed?: string;
}

export interface AssetMatchInput {
  assetId: string;
  assetLabel?: string;
  algorithmFamilyId?: string;
  parameterSetId?: string;
  publishedParameterName?: string;
  /** Optional inventory provenance notes (ENG-10). */
  inventoryProvenance?: string;
  /** Optional problem-family hint from inventory (never alone sufficient for confirmed impact). */
  problemFamilyId?: string;
}

/**
 * Research→asset impact outcomes (ENG-10).
 * POTENTIAL ≠ confirmed vulnerability. QUARANTINED is distinct from mere insufficiency.
 */
export type ImpactOutcome =
  | "CONFIRMED_APPLICABILITY"
  | "POTENTIAL_APPLICABILITY"
  | "NOT_APPLICABLE"
  | "INSUFFICIENT_EVIDENCE"
  | "CONFLICTING_EVIDENCE"
  | "QUARANTINED_EVIDENCE";

/** Machine-readable explanation for one claim×asset impact decision. */
export interface AssetImpactExplanation {
  claimId: string;
  claimTitle: string;
  sourceId: string;
  sourceTitle?: string;
  sourceTrustClass: TrustClass;
  evidenceIds: string[];
  evidenceSummaries: string[];
  algorithmFamilyId?: string;
  algorithmFamilyName?: string;
  parameterSetId?: string;
  parameterSetName?: string;
  matchQuality: MatchQuality;
  foundationId?: string;
  foundationClassCode?: FoundationClassCode;
  structureClass?: StructureClass;
  consistencyOutcome?: ClassificationConsistencyOutcome;
  attackModelId?: string;
  attackModelName?: string;
  resourceAssumptionIds: string[];
  resourceAssumptionSummaries: string[];
  mathematicalAssumptions: string[];
  missingEvidence: string[];
  contradictoryEvidence: string[];
  inclusionReasons: string[];
  exclusionReasons: string[];
  underlyingApplicabilityVerdict?: ApplicabilityVerdict;
  evidenceRequirementsNote: string;
}

export interface AssetImpactRecord {
  id: string;
  version: number;
  assessmentRunId: string;
  assetId: string;
  assetLabel?: string;
  inventoryProvenance?: string;
  claimId: string;
  /** Claim decision-content digest at assessment time (ENG-12). */
  claimContentDigest?: string;
  /** Claim contentVersion at assessment time (ENG-12). */
  claimContentVersion?: number;
  applicabilityDeterminationId?: string;
  outcome: ImpactOutcome;
  explanation: AssetImpactExplanation;
  lifecycle: RecordLifecycle;
  createdAt: string;
  invalidatedAt?: string;
  invalidationReason?: string;
}

export interface ImpactAssessmentRun {
  id: string;
  version: number;
  sourceIds: string[];
  claimIds: string[];
  /** claimId → decision-content digest assessed (ENG-12). */
  claimContentDigests?: Record<string, string>;
  claimContentVersions?: Record<string, number>;
  inventoryAssetIds: string[];
  inventoryDigest: string;
  inventorySize: number;
  outcomesSummary: Record<ImpactOutcome, number>;
  impactRecordIds: string[];
  limitations: string[];
  warnings: string[];
  deterministicFingerprint: string;
  createdAt: string;
  durationMs: number;
  lifecycle: RecordLifecycle;
}

/**
 * Operational freshness overlay (ENG-15).
 * Does not replace impact RecordLifecycle — impacts stay ACTIVE/INVALIDATED/etc.
 * Never treat absence of mutation events as proof of currency.
 */
export type OperationalFreshnessState =
  | "RECONCILED"
  | "KNOWN_STALE"
  | "RECONCILIATION_REQUIRED"
  | "RECONCILIATION_PENDING"
  | "RECONCILIATION_IN_PROGRESS"
  | "RECONCILIATION_FAILED"
  | "RECONCILIATION_INCOMPLETE"
  | "AWAITING_REASSESSMENT"
  | "UNKNOWN";

export type ReconciliationRunStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "FAILED"
  | "INCOMPLETE";

/** CRI-OPS-02 continuous-ingest cycle lifecycle (distinct from reconcile runs). */
export type ContinuousIngestCycleStatus =
  | "PENDING"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "FAILED"
  | "INCOMPLETE";

/**
 * Persisted continuous-ingest cycle identity (additive store overlay).
 * readinessClaim is always null — CONTINUOUS_INGESTION_READY is never stored.
 */
export interface ContinuousIngestCycleRun {
  id: string;
  status: ContinuousIngestCycleStatus;
  adapter: "scheduled-poll" | "webhook-batch" | "manual-feed";
  startedAt: string;
  completedAt?: string;
  initiatingActor: string;
  feedContentDigests: string[];
  ingestedSourceIds: string[];
  reconcileRunId?: string;
  reconcileOutcome:
    | "completed"
    | "failed"
    | "refused"
    | "skipped_unauthorized"
    | "pending";
  /** True when reconcile was incomplete/failed/skipped — must not imply WM advance. */
  incomplete: boolean;
  /** Always null — never emit CONTINUOUS_INGESTION_READY. */
  readinessClaim: null;
  warnings: string[];
}

export interface ReconciliationScope {
  /** Empty / omitted = all claims present at observation time. */
  claimIds?: string[];
  /** Empty / omitted = all assets with in-scope impacts. */
  assetIds?: string[];
  /** Optional inventory boundary digest observed for this run. */
  inventoryDigest?: string;
}

export interface ReconciliationChangeRecord {
  kind:
    | "CLAIM_DIGEST_DRIFT"
    | "MISSING_CLAIM"
    | "MISSING_BINDING"
    | "INACCESSIBLE_SOURCE"
    | "SCOPE_SKIP"
    | "NO_CHANGE";
  claimId?: string;
  impactId?: string;
  assetId?: string;
  detail: string;
}

export interface ReconciliationRun {
  id: string;
  version: number;
  status: ReconciliationRunStatus;
  startedAt: string;
  completedAt?: string;
  /** Operator/system identity when available. */
  initiatingActor: string;
  scope: ReconciliationScope;
  /** Canonical scope key this run covers. */
  scopeKey: string;
  observedClaimDigests: Record<string, string>;
  observedClaimVersions: Record<string, number>;
  observedInventoryDigest?: string;
  changesDetected: ReconciliationChangeRecord[];
  invalidatedImpactIds: string[];
  reassessmentRequiredImpactIds: string[];
  skippedItems: Array<{ id: string; reason: string }>;
  errors: Array<{ code: string; message: string }>;
  /** True when scope coverage was incomplete — must not advance watermark. */
  incomplete: boolean;
  outcomeDigest?: string;
  priorSuccessfulRunId?: string;
  /** Monotonic store-local sequence for concurrency arbitration. */
  sequence: number;
  /** ACTIVE = latest successful watermark-establishing run for its scopeKey. */
  lifecycle: RecordLifecycle;
  /** History rows are append-only; silent rewrite refused. */
  historyProtected: true;
}

export interface FreshnessWatermark {
  scopeKey: string;
  lastSuccessfulRunId: string;
  lastSuccessfulAt: string;
  sequence: number;
  claimDigests: Record<string, string>;
  claimVersions: Record<string, number>;
  inventoryDigest?: string;
}

export interface ReconciliationLock {
  runId: string;
  sequence: number;
  startedAt: string;
  actor: string;
}

export interface ImpactFreshnessView {
  impactId: string;
  assetId: string;
  claimId: string;
  impactLifecycle: RecordLifecycle;
  outcome: ImpactOutcome;
  freshness: OperationalFreshnessState;
  lastSuccessfulReconcileAt?: string;
  lastSuccessfulReconcileRunId?: string;
  evaluatedClaimDigest?: string;
  evaluatedClaimVersion?: number;
  observedClaimDigest?: string;
  staleReason?: string;
  reassessmentRequired: boolean;
  establishingRunId?: string;
}
