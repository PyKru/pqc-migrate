import type { DiscoveryReport, DiscoveredDependency } from "../discovery";

export interface RiskWeights {
  rsaDependency: number;
  sensitivity: number;
  keySizePenalty: number;
  exposureHint: number;
  complexity: number;
}

export const DEFAULT_WEIGHTS: RiskWeights = {
  rsaDependency: 0.3,
  sensitivity: 0.25,
  keySizePenalty: 0.2,
  exposureHint: 0.15,
  complexity: 0.1,
};

export interface AssetRisk {
  dependencyId: string;
  score: number;
  factors: Record<string, number>;
  recommendedSequence: number;
  rationale: string[];
}

export interface AssessmentReport {
  methodology: string;
  disclaimer: string;
  weights: RiskWeights;
  assets: AssetRisk[];
  organizationScore: number;
  quantumReadiness: number;
}

function sensitivityScore(s: DiscoveredDependency["dataSensitivity"]): number {
  switch (s) {
    case "critical":
      return 100;
    case "high":
      return 80;
    case "medium":
      return 50;
    default:
      return 25;
  }
}

function keySizePenalty(dep: DiscoveredDependency): number {
  if (!dep.keySize) return 40;
  if (dep.keySize <= 1024) return 100;
  if (dep.keySize <= 2048) return 70;
  if (dep.keySize <= 3072) return 40;
  return 20;
}

/**
 * Transparent, configurable scoring. A score is not a guarantee of security.
 */
export function assessDiscovery(
  report: DiscoveryReport,
  weights: RiskWeights = DEFAULT_WEIGHTS,
): AssessmentReport {
  const assets: AssetRisk[] = report.dependencies.map((dep) => {
    const factors = {
      rsaDependency: dep.algorithm.startsWith("RSA") ? 90 : 35,
      sensitivity: sensitivityScore(dep.dataSensitivity),
      keySizePenalty: keySizePenalty(dep),
      exposureHint: dep.purpose === "tls" || dep.purpose === "certificate-auth" ? 75 : 45,
      complexity: Math.min(100, dep.integrationRisks.length * 25 + 20),
    };

    const score = Math.round(
      factors.rsaDependency * weights.rsaDependency +
        factors.sensitivity * weights.sensitivity +
        factors.keySizePenalty * weights.keySizePenalty +
        factors.exposureHint * weights.exposureHint +
        factors.complexity * weights.complexity,
    );

    const rationale = [
      `${dep.algorithm} used for ${dep.purpose}`,
      `Data sensitivity classified as ${dep.dataSensitivity}`,
      "RSA/ECC remain vulnerable to sufficiently capable quantum computers (HNDL risk for long-lived data).",
    ];

    return {
      dependencyId: dep.id,
      score,
      factors,
      recommendedSequence: 0,
      rationale,
    };
  });

  assets.sort((a, b) => b.score - a.score);
  assets.forEach((a, i) => {
    a.recommendedSequence = i + 1;
  });

  const organizationScore =
    assets.length === 0
      ? 0
      : Math.round(assets.reduce((s, a) => s + a.score, 0) / assets.length);

  const quantumReadiness = Math.max(0, 100 - organizationScore);

  return {
    methodology:
      "Weighted sum of RSA dependency, sensitivity, classical key size, exposure hints, and integration complexity. Configurable via RiskWeights.",
    disclaimer:
      "Scores prioritize migration work; they are not assurances of cryptographic strength or compliance.",
    weights,
    assets,
    organizationScore,
    quantumReadiness,
  };
}
