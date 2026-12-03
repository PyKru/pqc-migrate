/**
 * CVR-01 Phase 3 — organizational asset matching types.
 * Technical scope ≠ organizational exposure (non-negotiable separation).
 *
 * SoT after CRI-TRANSFORM-01-B70 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/organizational-exposure/types.ts` (compat re-export
 * retained at old path). Does not weaken evidence isolation / identity / auth,
 * rewrite verdicts, reopen CRI-00 EXTERNAL_HOLD, or authorize production cutover.
 */
import type { CvrExposureState, CvrId, TechnicalScopeConfidence } from "../types";
import type { PHASE3_AUTHORIZED_TRUST_CLASS } from "../phase-3-authorization";

export type OrgMatchQuality =
  | "EXACT"
  | "PARTIAL_PARAMS"
  | "FAMILY_ONLY"
  | "NONE"
  | "UNKNOWN";

export type OrgInventoryTrustLabel =
  | "SYNTHETIC_FIXTURE"
  | "EXPLICITLY_UNTRUSTED"
  | "INTEGRITY_VERIFIED"
  | "UNKNOWN";

export interface OrgAssetInput {
  assetId: string;
  algorithmFamily?: string;
  parameterSet?: string;
  primitive?: string;
  protocol?: string;
  environment?: string;
  criticality?: "critical" | "high" | "medium" | "low" | "unknown";
  internetAccessible?: boolean;
  dataSensitivity?: "high" | "medium" | "low" | "unknown";
  inventoryTrust: OrgInventoryTrustLabel;
  /** Optional CBOM / discovery references — never treated as proof alone. */
  evidenceRefs?: string[];
}

export interface OrgAssetMatch {
  matchId: string;
  caseId: CvrId;
  claimId: CvrId;
  scopeId: CvrId;
  assetId: string;
  matchQuality: OrgMatchQuality;
  scopeConfidence: TechnicalScopeConfidence;
  inventoryTrust: OrgInventoryTrustLabel;
  trustClass: typeof PHASE3_AUTHORIZED_TRUST_CLASS | "INTEGRITY_TRUSTED_BLOCKED";
  rationale: string[];
  unresolvedQuestions: string[];
  /** True only when inventory is synthetic/untrusted lab class under current auth. */
  orgAuthoritative: false | true;
  matchedAt: string;
}

export interface OrgMatchRunResult {
  matches: OrgAssetMatch[];
  blockedIntegrityTrustedAttempts: number;
  trustClass: typeof PHASE3_AUTHORIZED_TRUST_CLASS;
  notes: string[];
}

export type ExposureAuthorityLabel =
  | "LAB_NON_AUTHORITATIVE"
  | "ORG_AUTHORITATIVE_BLOCKED";

export interface Phase3ExposureRecord {
  exposureAssessmentId: CvrId;
  caseId: CvrId;
  claimId: CvrId;
  assetId: string;
  scopeId?: CvrId;
  matchIds: string[];
  exposureState: CvrExposureState;
  confidence: "high" | "medium" | "low" | "unknown";
  rationale: string[];
  authorityLabel: ExposureAuthorityLabel;
  orgAuthoritative: boolean;
  trustClass: typeof PHASE3_AUTHORIZED_TRUST_CLASS;
  cri00HoldApplied: boolean;
  assessedAt: string;
  assessmentVersion: number;
  intelligenceAssessmentId?: string;
}
