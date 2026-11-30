/**
 * Research update and reassessment workflow.
 * Never silently overwrites prior assessments.
 */

import type {
  CryptographicFinding,
  ExposureAssessment,
  MigrationRecommendation,
} from "./types";
import { assessExposures } from "./exposure";
import { matchFindingsToInventory } from "./match";
import { generateRecommendations } from "./recommend";
import type { CryptographicAsset } from "../discovery/types";

export interface AssessmentHistoryEntry {
  recordedAt: string;
  findings: CryptographicFinding[];
  exposures: ExposureAssessment[];
  recommendations: MigrationRecommendation[];
  reason: string;
}

export interface ReassessmentResult {
  findings: CryptographicFinding[];
  exposures: ExposureAssessment[];
  recommendations: MigrationRecommendation[];
  history: AssessmentHistoryEntry[];
  transitions: Array<{
    assetId: string;
    findingId: string;
    fromState: string;
    toState: string;
    priorAssessmentId: string;
    newAssessmentId: string;
    reason: string;
  }>;
}

/**
 * Apply revision/retraction metadata across findings, then reassess inventory.
 */
export function applyFindingRevisions(
  findings: CryptographicFinding[]
): CryptographicFinding[] {
  const byId = new Map(findings.map((f) => [f.id, { ...f }]));

  const markPrior = (
    priorId: string,
    prior: CryptographicFinding,
    nextStatus: "RETRACTED" | "SUPERSEDED",
    by: string
  ): void => {
    byId.set(priorId, {
      ...prior,
      status: nextStatus,
      lastUpdated: prior.lastUpdated,
      confidence: {
        level: nextStatus === "RETRACTED" ? "high" : prior.confidence.level,
        rationale: [
          ...prior.confidence.rationale,
          `${nextStatus === "RETRACTED" ? "Retracted" : "Superseded"} by ${by}.`,
        ],
      },
    });
  };

  const findTargets = (token: string): string[] => {
    const out: string[] = [];
    for (const [id, prior] of byId) {
      if (
        id === token ||
        id.includes(token) ||
        prior.sourceReferences.some((s) => s.urlOrPath.includes(token))
      ) {
        out.push(id);
      }
    }
    return out;
  };

  for (const f of findings) {
    const nextStatus = f.status === "RETRACTED" ? "RETRACTED" : "SUPERSEDED";
    const tokens = [
      ...(f.revises ?? []),
      ...f.sourceReferences.flatMap((s) => s.supersedes ?? []),
    ];
    for (const token of tokens) {
      for (const targetId of findTargets(token)) {
        if (targetId === f.id) continue;
        const prior = byId.get(targetId);
        if (!prior) continue;
        if (prior.status === "RETRACTED") continue;
        markPrior(targetId, prior, nextStatus, f.id);
      }
    }
  }

  return [...byId.values()].sort((a, b) => a.id.localeCompare(b.id));
}

export function reassessAgainstInventory(
  findings: CryptographicFinding[],
  assets: CryptographicAsset[],
  priorExposures: ExposureAssessment[],
  priorRecommendations: MigrationRecommendation[],
  reason: string,
  recordedAt = new Date().toISOString(),
  inventoryCustodyReceipts?: import("../discovery/inventory-custody").InventoryCustodyReceipt[],
): ReassessmentResult {
  const revised = applyFindingRevisions(findings);
  const matches = matchFindingsToInventory(revised, assets);
  const exposures = assessExposures(revised, matches, {
    assessedAt: recordedAt,
    prior: priorExposures,
    assets,
    inventoryCustodyReceipts,
  });
  let recommendations = generateRecommendations(revised, exposures, assets);

  // Supersede prior recommendations when exposure state changes
  const superseded: MigrationRecommendation[] = [];
  for (const prev of priorRecommendations) {
    const next = recommendations.find(
      (r) => r.findingId === prev.findingId && r.assetId === prev.assetId
    );
    if (!next || next.action !== prev.action || next.priority !== prev.priority) {
      superseded.push({
        ...prev,
        status: "superseded",
      });
      if (next) {
        recommendations = recommendations.map((r) =>
          r.id === next.id
            ? { ...r, supersedes: [...(r.supersedes ?? []), prev.id] }
            : r
        );
      }
    }
  }

  const transitions: ReassessmentResult["transitions"] = [];
  for (const exp of exposures) {
    if (exp.priorAssessmentId && exp.changeReason?.includes("changed")) {
      const prior = priorExposures.find((p) => p.assessmentId === exp.priorAssessmentId);
      if (prior) {
        transitions.push({
          assetId: exp.assetId,
          findingId: exp.findingId,
          fromState: prior.state,
          toState: exp.state,
          priorAssessmentId: prior.assessmentId,
          newAssessmentId: exp.assessmentId,
          reason: exp.changeReason,
        });
      }
    }
  }

  const history: AssessmentHistoryEntry[] = [
    {
      recordedAt: priorExposures[0]?.assessedAt ?? recordedAt,
      findings: findings,
      exposures: priorExposures,
      recommendations: priorRecommendations,
      reason: "prior-snapshot",
    },
    {
      recordedAt,
      findings: revised,
      exposures,
      recommendations: [...recommendations, ...superseded],
      reason,
    },
  ];

  return {
    findings: revised,
    exposures,
    recommendations: [...recommendations, ...superseded],
    history,
    transitions,
  };
}
