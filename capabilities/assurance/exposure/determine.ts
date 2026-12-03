/**
 * Phase 3 exposure determination.
 * Reuses CVR exposure vocabulary; never equates technical scope with org vulnerability.
 
 *
 * SoT after CRI-TRANSFORM-01-B73 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/exposure/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 scope.
*/
import { newCvrId } from "../ids";
import { CvrDomainError } from "../errors";
import type { CvrCaseService } from "../service";
import type { CvrExposureState, CvrId, ExposureAssessment } from "../types";
import type { OrgAssetMatch } from "../organizational-exposure/types";
import type { Phase3ExposureRecord } from "../organizational-exposure/types";
import { decideExposureAuthority, assertOrgAuthoritativeConfirmedAllowed } from "./trust-gate";

export interface DetermineExposuresInput {
  caseId: CvrId;
  matches: OrgAssetMatch[];
  assessedAt?: string;
  seedPrefix?: string;
  /** Persist into case store via CvrCaseService.addExposureAssessment. */
  persist?: boolean;
}

export interface DetermineExposuresResult {
  exposures: Phase3ExposureRecord[];
  persistedIds: CvrId[];
  notes: string[];
}

function mapMatchToExposureState(
  match: OrgAssetMatch,
): { state: CvrExposureState; confidence: Phase3ExposureRecord["confidence"]; rationale: string[] } {
  const rationale = [...match.rationale];

  if (match.scopeConfidence === "REQUIRES_EXPERT_REVIEW") {
    return {
      state: "REQUIRES_EXPERT_REVIEW",
      confidence: "low",
      rationale: [
        ...rationale,
        "Technical scope requires expert review — deterministic org exposure cannot confirm.",
      ],
    };
  }

  if (match.matchQuality === "FAMILY_ONLY") {
    return {
      state: "POTENTIALLY_AFFECTED",
      confidence: "low",
      rationale: [
        ...rationale,
        "Family-only match → POTENTIALLY_AFFECTED (never CONFIRMED).",
      ],
    };
  }

  if (match.matchQuality === "PARTIAL_PARAMS") {
    return {
      state: "POTENTIALLY_AFFECTED",
      confidence: "low",
      rationale: [
        ...rationale,
        "Partial parameter relevance → POTENTIALLY_AFFECTED.",
      ],
    };
  }

  if (match.matchQuality === "UNKNOWN") {
    return {
      state: "UNKNOWN",
      confidence: "unknown",
      rationale: [...rationale, "Insufficient match evidence."],
    };
  }

  if (match.matchQuality === "EXACT") {
    if (
      match.scopeConfidence === "BROAD_THEORETICAL" ||
      match.scopeConfidence === "UNKNOWN"
    ) {
      return {
        state: "REQUIRES_EXPERT_REVIEW",
        confidence: "low",
        rationale: [
          ...rationale,
          "Exact token match with broad/unknown technical confidence → expert review, not CONFIRMED.",
        ],
      };
    }
    if (match.scopeConfidence === "BOUNDED") {
      return {
        state: "POTENTIALLY_AFFECTED",
        confidence: "medium",
        rationale: [
          ...rationale,
          "Exact parameter match under BOUNDED technical scope → POTENTIALLY_AFFECTED (lab).",
        ],
      };
    }
    // EXACT + EXACT scope confidence — lab CONFIRMED (non-authoritative)
    return {
      state: "CONFIRMED_AFFECTED",
      confidence: "medium",
      rationale: [
        ...rationale,
        "Exact parameter + EXACT scope confidence → lab CONFIRMED_AFFECTED (non-authoritative under CRI-00 hold).",
      ],
    };
  }

  return {
    state: "UNKNOWN",
    confidence: "unknown",
    rationale: [...rationale, "Unhandled match quality — fail closed to UNKNOWN."],
  };
}

export function determineExposures(
  service: CvrCaseService,
  input: DetermineExposuresInput,
): DetermineExposuresResult {
  const agg = service.getCase(input.caseId);
  const assessedAt = input.assessedAt ?? new Date().toISOString();
  const exposures: Phase3ExposureRecord[] = [];
  const persistedIds: CvrId[] = [];
  const notes: string[] = [
    "Exposure confidence is independent of organizational priority.",
    "Lab CONFIRMED_AFFECTED ≠ org-authoritative vulnerability alert.",
  ];

  for (const [idx, match] of input.matches.entries()) {
    if (match.caseId !== input.caseId) {
      throw new CvrDomainError(
        "CROSS_CASE_ISOLATION",
        `match ${match.matchId} belongs to case ${match.caseId}, not ${input.caseId}`,
      );
    }
    if (!agg.claims[match.claimId]) {
      throw new CvrDomainError(
        "MISSING_RELATIONSHIP",
        `claim missing for match: ${match.claimId}`,
      );
    }

    const mapped = mapMatchToExposureState(match);
    const authority = decideExposureAuthority(mapped.state);
    assertOrgAuthoritativeConfirmedAllowed(false, mapped.state);

    const exposureAssessmentId = newCvrId("exposure", {
      seed: `${input.seedPrefix ?? "p3-exp"}-${idx}-${match.assetId}`,
    });

    const record: Phase3ExposureRecord = {
      exposureAssessmentId,
      caseId: input.caseId,
      claimId: match.claimId,
      assetId: match.assetId,
      scopeId: match.scopeId,
      matchIds: [match.matchId],
      exposureState: mapped.state,
      confidence: mapped.confidence,
      rationale: [...mapped.rationale, ...authority.notes],
      authorityLabel: authority.authorityLabel,
      orgAuthoritative: authority.orgAuthoritative,
      trustClass: authority.trustClass,
      cri00HoldApplied: authority.cri00HoldApplied,
      assessedAt,
      assessmentVersion: 1,
    };
    exposures.push(record);

    if (input.persist) {
      const entity: Omit<ExposureAssessment, "caseId"> = {
        exposureAssessmentId: record.exposureAssessmentId,
        claimId: record.claimId,
        assetId: record.assetId,
        findingScopeId: record.scopeId,
        matchingEvidenceIds: record.matchIds,
        integrityVerificationReferences: [],
        custodyReferences: [],
        exposureState: record.exposureState,
        confidence: record.confidence,
        rationale: record.rationale,
        assessedAt: record.assessedAt,
        assessmentVersion: record.assessmentVersion,
      };
      service.addExposureAssessment(input.caseId, entity);
      persistedIds.push(record.exposureAssessmentId);
    }
  }

  return { exposures, persistedIds, notes };
}
