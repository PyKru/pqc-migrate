/**
 * Phase 3 risk scoring / prioritization.
 * Operator-visible dimensions — never silent auto-migrate.
 
 *
 * SoT after CRI-TRANSFORM-01-B73 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/exposure/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, invent ACCEPTED_RISK owners, or expand Phase 3 scope.
*/
import { newCvrId } from "../ids";
import { CvrDomainError } from "../errors";
import type { CvrCaseService } from "../service";
import type { CvrId, RiskAssessment } from "../types";
import type { Phase3ExposureRecord } from "../organizational-exposure/types";
import type { OrgAssetInput } from "../organizational-exposure/types";

export interface PrioritizeRisksInput {
  caseId: CvrId;
  exposures: Phase3ExposureRecord[];
  assets?: OrgAssetInput[];
  assessedAt?: string;
  seedPrefix?: string;
  persist?: boolean;
}

export interface PrioritizeRisksResult {
  risks: RiskAssessment[];
  persistedIds: CvrId[];
  notes: string[];
}

function tierFor(
  exposure: Phase3ExposureRecord,
  asset?: OrgAssetInput,
): RiskAssessment["priorityTier"] {
  if (exposure.exposureState === "NOT_AFFECTED_BY_THIS_FINDING") return "none";
  if (exposure.exposureState === "UNKNOWN") return "monitor";
  if (exposure.exposureState === "REQUIRES_EXPERT_REVIEW") return "monitor";

  const criticality = asset?.criticality ?? "unknown";
  const internet = asset?.internetAccessible === true;
  const sensitive = asset?.dataSensitivity === "high";

  if (exposure.exposureState === "CONFIRMED_AFFECTED") {
    if (criticality === "critical" || (internet && sensitive)) return "critical";
    if (criticality === "high" || internet) return "high";
    return "medium";
  }

  // POTENTIALLY_AFFECTED
  if (criticality === "critical" && internet) return "high";
  if (criticality === "high" || internet || sensitive) return "medium";
  return "low";
}

export function prioritizeRisks(
  service: CvrCaseService,
  input: PrioritizeRisksInput,
): PrioritizeRisksResult {
  const agg = service.getCase(input.caseId);
  const assessedAt = input.assessedAt ?? new Date().toISOString();
  const byAsset = new Map((input.assets ?? []).map((a) => [a.assetId, a]));
  const risks: RiskAssessment[] = [];
  const persistedIds: CvrId[] = [];
  const notes = [
    "Priority is organizational urgency — not exposure confidence.",
    "Risk scoring never triggers migration execution.",
    "Lab non-authoritative exposures still produce operator-visible priority tiers.",
  ];

  for (const [idx, exposure] of input.exposures.entries()) {
    if (exposure.caseId !== input.caseId) {
      throw new CvrDomainError(
        "CROSS_CASE_ISOLATION",
        `exposure ${exposure.exposureAssessmentId} case mismatch`,
      );
    }
    if (input.persist && !agg.exposures[exposure.exposureAssessmentId]) {
      throw new CvrDomainError(
        "MISSING_RELATIONSHIP",
        `persist risk requires stored exposure ${exposure.exposureAssessmentId}`,
      );
    }

    const asset = byAsset.get(exposure.assetId);
    const priorityTier = tierFor(exposure, asset);
    const riskAssessmentId = newCvrId("risk", {
      seed: `${input.seedPrefix ?? "p3-risk"}-${idx}-${exposure.assetId}`,
    });

    const risk: RiskAssessment = {
      riskAssessmentId,
      caseId: input.caseId,
      exposureAssessmentId: exposure.exposureAssessmentId,
      version: 1,
      assessedAt,
      dimensions: {
        exposureCertainty: exposure.confidence,
        assetCriticality: asset?.criticality ?? "unknown",
        internetAccessibility: asset?.internetAccessible
          ? "internet-accessible"
          : asset?.internetAccessible === false
            ? "not-internet-accessible"
            : "unknown",
        dataSensitivity: asset?.dataSensitivity ?? "unknown",
        dataRetentionHorizon: "unknown",
        keyOrSignatureLifetime: "unknown",
        attackerCapabilityAssumptions: "lab-default-unspecified",
        exploitFeasibility: exposure.exposureState,
        compensatingControls: "unknown",
        migrationDifficulty: "unknown",
        operationalDisruption: "unknown",
      },
      priorityTier,
      explanation: [
        `Exposure state=${exposure.exposureState} (authority=${exposure.authorityLabel}).`,
        `orgAuthoritative=${exposure.orgAuthoritative} cri00HoldApplied=${exposure.cri00HoldApplied}.`,
        `Derived priorityTier=${priorityTier}.`,
        "Does not authorize migration execution or ACCEPTED_RISK.",
      ],
      inputReferences: [
        exposure.exposureAssessmentId,
        ...exposure.matchIds,
      ],
    };
    risks.push(risk);

    if (input.persist) {
      const { caseId: _caseId, ...rest } = risk;
      void _caseId;
      service.addRiskAssessment(input.caseId, rest);
      persistedIds.push(riskAssessmentId);
    }
  }

  return { risks, persistedIds, notes };
}
