/**
 * Emergency Cryptographic Vulnerability Response (CVR) models.
 *
 * Composes intelligence → exposure → strategy → bounded migration intent → reassessment.
 * Does not claim scientific proof of a new attack or invent replacement algorithms.
 */

import type {
  CryptographicFinding,
  ExposureAssessment,
  IntelligenceRunResult,
  InventoryMatch,
  MigrationRecommendation,
  PriorityTier,
  ResearchSourceReference,
} from "../types";
import type { CryptographicAsset } from "../../discovery/types";
import type { PrimitiveRecord } from "../knowledge/registry";

export const CVR_SCHEMA_VERSION = "1.0.0" as const;
export const CVR_PACKAGE_VERSION = "0.1.0" as const;

/** Workflow stages — fixed order for emergency response. */
export type CvrStageId =
  | "intelligence-intake"
  | "cryptographic-claim-verification"
  | "enterprise-exposure-mapping"
  | "risk-and-migration-planning"
  | "hybrid-and-replacement-strategy"
  | "controlled-migration"
  | "independent-validation-and-reassessment";

export type CvrStageStatus =
  | "completed"
  | "completed_with_uncertainty"
  | "blocked"
  | "skipped"
  | "not_authorized";

export type PrimitiveRoleClass =
  | "kem"
  | "signature"
  | "hybrid-kem"
  | "key-exchange"
  | "classical-asymmetric"
  | "symmetric"
  | "unknown";

/**
 * Transition strategy — never a universal "enable hybrid" recommendation.
 * Hybrid KEM is only considered for key-establishment weaknesses under investigation.
 */
export type TransitionStrategyKind =
  | "preserve-and-monitor"
  | "expert-review-before-change"
  | "hybrid-kem-while-investigating"
  | "replace-kem"
  | "replace-signature"
  | "reissue-trust-materials"
  | "review-hybrid-construction"
  | "reject-universal-hybrid"
  | "investigate-unknown-scope";

export interface CvrSourcePreservation {
  sourceId: string;
  title: string;
  publicationType: string;
  organizationOrAuthor: string;
  urlOrPath: string;
  retrievedAt: string;
  contentSha256: string;
  authenticity: string;
  isSecondaryReporting: boolean;
  intakeDisposition:
    | "preserved-for-claim-extraction"
    | "preserved-secondary-no-claim"
    | "preserved-context-only"
    | "rejected";
  notes: string[];
}

export interface CvrClaimVerification {
  findingId: string;
  title: string;
  findingType: string;
  status: string;
  primitiveIds: string[];
  parameterSetIds: string[];
  assumptionIds: string[];
  roleClass: PrimitiveRoleClass;
  attackDemonstrated: boolean;
  attackConcrete: boolean;
  attackAsymptotic: boolean;
  scientificConfidence: "high" | "medium" | "low" | "unknown";
  /** Organizational urgency is tracked separately from scientific confidence. */
  uncertaintyNotes: string[];
  excludesAsConfirmedSubject: string[];
}

export interface CvrExposureMapEntry {
  assetId: string;
  findingId: string;
  state: ExposureAssessment["state"];
  roleClass: PrimitiveRoleClass;
  internetFacing: boolean;
  environment?: string;
  longLivedHint: boolean;
}

export interface CvrTransitionStrategy {
  findingId: string;
  roleClass: PrimitiveRoleClass;
  kind: TransitionStrategyKind;
  rationale: string[];
  /** Explicit prohibitions (e.g. hybrid KEM does not fix signature breaks). */
  prohibitions: string[];
  recommendedActions: string[];
  interoperabilityNotes: string[];
  rollbackNotes: string[];
}

export interface CvrControlledMigrationIntent {
  findingId: string;
  assetId: string;
  recommendationId?: string;
  strategyKind: TransitionStrategyKind;
  authorizationRequired: true;
  checkpoints: string[];
  evidenceBindings: string[];
  recoveryProcedures: string[];
  /** Never auto-executed by CVR. */
  autoExecute: false;
  status: "planned" | "awaiting-authorization" | "blocked-uncertainty";
}

export interface CvrValidationRecord {
  stage: CvrStageId;
  status: CvrStageStatus;
  summary: string;
  details: string[];
  startedAt: string;
  finishedAt: string;
}

export interface CvrAssuranceBoundaryNotice {
  invCustStatus: "IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION";
  invCustCommits: string[];
  e2eExposureVerdict: "VERIFIED_WITH_LIMITATIONS";
  notes: string[];
}

export interface CvrStageResult {
  stage: CvrStageId;
  status: CvrStageStatus;
  summary: string;
  details: string[];
}

export interface EmergencyCvrResult {
  kind: "pqc-migrate-emergency-cvr";
  schemaVersion: typeof CVR_SCHEMA_VERSION;
  packageVersion: typeof CVR_PACKAGE_VERSION;
  runId: string;
  startedAt: string;
  finishedAt: string;
  exerciseLabel: string;
  synthetic: boolean;
  stages: CvrStageResult[];
  preservedSources: CvrSourcePreservation[];
  skippedDocuments: Array<{ documentId: string; reason: string }>;
  claimVerifications: CvrClaimVerification[];
  exposureMap: CvrExposureMapEntry[];
  strategies: CvrTransitionStrategy[];
  migrationIntents: CvrControlledMigrationIntent[];
  recommendations: MigrationRecommendation[];
  intelligence: IntelligenceRunResult;
  validation: CvrValidationRecord[];
  assuranceBoundaries: CvrAssuranceBoundaryNotice;
  limitations: string[];
  executiveBrief: string[];
}

export interface EmergencyCvrOptions {
  adapters: import("../sources/adapter").ResearchSourceAdapter[];
  assets: CryptographicAsset[];
  exerciseLabel: string;
  runId?: string;
  startedAt?: string;
  finishedAt?: string;
  assessedAt?: string;
  synthetic?: boolean;
  /**
   * Optional prior intelligence run for reassessment/validation stage.
   * When omitted, validation re-runs match/exposure against the same inventory.
   */
  priorIntelligence?: IntelligenceRunResult;
  inventoryCustodyReceipts?: import("../../discovery/inventory-custody").InventoryCustodyReceipt[];
}

export type { CryptographicFinding, InventoryMatch, PrimitiveRecord, ResearchSourceReference };
