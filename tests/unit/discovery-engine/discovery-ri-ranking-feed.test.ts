/**
 * CRI-ENTERPRISE-TRANSFORM-01 W1 — RI applicability → lab priority ranking.
 */
import { describe, expect, it } from "vitest";
import {
  applyRiRiskFeedToAssessment,
  buildRankingDeltas,
  rankingDeltaForMatchQuality,
  RI_RANKING_DELTA_EXACT,
  RI_RANKING_DELTA_PARTIAL_PARAMS,
} from "../../../capabilities/discovery/discovery-ri-bridge";
import type { ApplicabilityDetermination } from "../../../cri";
import type {
  AssessmentReport,
  AssetRisk,
  RsaUrgencyBriefing,
} from "../../../capabilities/pqc_migration/assessment";

function stubRsaUrgency(
  posture: AssessmentReport["riskPosture"] = "baseline",
): RsaUrgencyBriefing {
  return {
    title: "What changes if classical RSA pressure rises",
    posture,
    postureOperatorSelected: true,
    disclaimer: "fixture",
    inventory: {
      rsaTotal: 0,
      rsa1024: 0,
      rsa2048: 0,
      keyTransport: 0,
      backupWrap: 0,
      databaseWrap: 0,
      longRetentionEnvelopes: 0,
      classicalTls: 0,
      signatureAuth: 0,
    },
    topAssets: [],
    first72HourActions: [],
  };
}

function det(
  partial: Pick<ApplicabilityDetermination, "assetId" | "matchQuality"> &
    Partial<
      Pick<
        ApplicabilityDetermination,
        "claimId" | "verdict" | "parameterSetId" | "rationale"
      >
    >,
): ApplicabilityDetermination {
  return {
    id: `det-${partial.assetId}-${partial.matchQuality}`,
    version: 1,
    claimId: partial.claimId ?? "claim-1",
    parameterSetId: partial.parameterSetId ?? "ps-test",
    assetId: partial.assetId,
    matchQuality: partial.matchQuality,
    verdict: partial.verdict ?? "NOT_APPLICABLE",
    lifecycle: "ACTIVE",
    rationale: partial.rationale ?? ["lab fixture"],
    dependentEvidenceIds: [],
    createdAt: "2026-12-12T00:00:00.000Z",
  };
}

function baseAssessment(assets: AssetRisk[]): AssessmentReport {
  return {
    methodology: "test",
    disclaimer: "baseline disclaimer",
    riskPosture: "baseline",
    postureBanner: "operator-selected",
    weights: {
      rsaDependency: 0.25,
      sensitivity: 0.2,
      keySizePenalty: 0.15,
      exposureHint: 0.15,
      complexity: 0.1,
      hndlLifetime: 0.15,
    },
    assets: assets.map((a, i) => ({ ...a, recommendedSequence: i + 1 })),
    organizationScore: 50,
    quantumReadiness: 50,
    categoryDistribution: {
      critical: 0,
      high: 0,
      medium: assets.length,
      low: 0,
      informational: 0,
    },
    rsaUrgency: stubRsaUrgency("baseline"),
  };
}

describe("CRI-ENTERPRISE-TRANSFORM-01 RI ranking feed", () => {
  it("maps matchQuality to deterministic deltas and fails closed otherwise", () => {
    expect(rankingDeltaForMatchQuality("EXACT")).toBe(RI_RANKING_DELTA_EXACT);
    expect(rankingDeltaForMatchQuality("PARTIAL_PARAMS")).toBe(
      RI_RANKING_DELTA_PARTIAL_PARAMS,
    );
    expect(rankingDeltaForMatchQuality("FAMILY_ONLY")).toBe(0);
    expect(rankingDeltaForMatchQuality("NONE")).toBe(0);
    expect(rankingDeltaForMatchQuality(undefined)).toBe(0);
  });

  it("changing EXACT → PARTIAL_PARAMS changes ranking delta", () => {
    const exact = buildRankingDeltas([
      det({ assetId: "asset-a", matchQuality: "EXACT" }),
    ]);
    const partial = buildRankingDeltas([
      det({ assetId: "asset-a", matchQuality: "PARTIAL_PARAMS" }),
    ]);
    expect(exact[0]!.delta).toBe(RI_RANKING_DELTA_EXACT);
    expect(partial[0]!.delta).toBe(RI_RANKING_DELTA_PARTIAL_PARAMS);
    expect(exact[0]!.delta).toBeGreaterThan(partial[0]!.delta);
    expect(exact[0]!.promotesToConfirmed).toBe(false);
    expect(exact[0]!.vulnerabilityDeclared).toBe(false);
  });

  it("applies deltas to scores and resequences recommendedSequence", () => {
    const assessment = baseAssessment([
      {
        dependencyId: "low-id",
        score: 50,
        category: "medium",
        factors: {},
        recommendedSequence: 2,
        rationale: ["low"],
      },
      {
        dependencyId: "high-id",
        score: 55,
        category: "medium",
        factors: {},
        recommendedSequence: 1,
        rationale: ["high"],
      },
    ]);

    const deltas = buildRankingDeltas([
      det({ assetId: "low-id", matchQuality: "EXACT" }),
    ]);
    const fed = applyRiRiskFeedToAssessment(assessment, [], deltas);

    const low = fed.assets.find((a) => a.dependencyId === "low-id")!;
    const high = fed.assets.find((a) => a.dependencyId === "high-id")!;
    expect(low.score).toBe(50 + RI_RANKING_DELTA_EXACT);
    expect(high.score).toBe(55);
    expect(low.score).toBeGreaterThan(high.score);
    expect(low.recommendedSequence).toBe(1);
    expect(high.recommendedSequence).toBe(2);
    expect(low.factors.riApplicabilityPriority).toBe(RI_RANKING_DELTA_EXACT);
    expect(fed.disclaimer).toMatch(/lab priority ranking deltas/i);
    expect(fed.disclaimer).toMatch(/do not declare production vulnerabilities/i);
  });

  it("family-only determinations do not invent ranking deltas", () => {
    expect(
      buildRankingDeltas([
        det({ assetId: "asset-a", matchQuality: "FAMILY_ONLY" }),
      ]),
    ).toEqual([]);
  });
});
