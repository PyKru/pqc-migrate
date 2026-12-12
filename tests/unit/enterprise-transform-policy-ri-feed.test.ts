/**
 * CRI-ENTERPRISE-TRANSFORM-01 W3 — policy anti-silent-downgrade × posture × RI feed.
 */
import { describe, expect, it } from "vitest";
import {
  allowsSilentDowngrade,
  assertNoSilentDowngrade,
  createDefaultPolicy,
  createPolicyForPosture,
  enforceNegotiation,
  enforceNegotiationForPosture,
} from "../../core/policy-engine";
import {
  applyRiRiskFeedToAssessment,
  buildRankingDeltas,
  RI_RANKING_DELTA_EXACT,
} from "../../capabilities/discovery/discovery-ri-bridge";
import type { ApplicabilityDetermination } from "../../cri";
import type { AssessmentReport } from "../../capabilities/pqc_migration/assessment";
import { RISK_POSTURE_BANNERS } from "../../capabilities/pqc_migration/assessment";

describe("CRI-ENTERPRISE-TRANSFORM-01 policy × posture × RI feed", () => {
  it("forbids silent downgrade under every operator posture", () => {
    expect(allowsSilentDowngrade()).toBe(false);
    expect(() => assertNoSilentDowngrade("ML-KEM-768", "RSA-2048")).toThrow(
      /Refusing silent downgrade/,
    );

    for (const posture of ["baseline", "elevated", "emergency"] as const) {
      expect(RISK_POSTURE_BANNERS[posture]).toMatch(/operator-selected/i);
      const policy = createPolicyForPosture(posture);
      const result = enforceNegotiationForPosture(policy, posture, {
        requested: "ML-KEM-768",
        negotiated: "RSA-2048",
        actor: "test",
        reason: "would-be-silent",
      });
      expect(result.ok).toBe(false);
    }
  });

  it("RI ranking feed does not authorize silent algorithm downgrade", () => {
    const policy = createDefaultPolicy();
    const negotiation = enforceNegotiation(policy, {
      requested: "ML-KEM-1024",
      negotiated: "RSA-2048",
      actor: "ri-feed",
      reason: "ranking-boost-misread-as-downgrade-ok",
    });
    expect(negotiation.ok).toBe(false);

    const assessment: AssessmentReport = {
      methodology: "test",
      disclaimer: "d",
      riskPosture: "emergency",
      postureBanner: RISK_POSTURE_BANNERS.emergency,
      weights: {
        rsaDependency: 0.25,
        sensitivity: 0.2,
        keySizePenalty: 0.15,
        exposureHint: 0.15,
        complexity: 0.1,
        hndlLifetime: 0.15,
      },
      assets: [
        {
          dependencyId: "a1",
          score: 70,
          category: "high",
          factors: {},
          recommendedSequence: 1,
          rationale: ["rsa"],
        },
      ],
      organizationScore: 70,
      quantumReadiness: 30,
      categoryDistribution: {
        critical: 0,
        high: 1,
        medium: 0,
        low: 0,
        informational: 0,
      },
    };
    const deltas = buildRankingDeltas([
      {
        claimId: "c1",
        assetId: "a1",
        verdict: "NOT_APPLICABLE",
        matchQuality: "EXACT",
        algorithmFamilyId: "af",
        reasons: [],
      } as ApplicabilityDetermination,
    ]);
    const fed = applyRiRiskFeedToAssessment(assessment, [], deltas);
    expect(fed.assets[0]!.score).toBe(70 + RI_RANKING_DELTA_EXACT);
    expect(allowsSilentDowngrade()).toBe(false);
    expect(fed.disclaimer).toMatch(/not classical-break evidence/i);
  });
});
