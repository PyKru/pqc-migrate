import { promises as fs } from "node:fs";
import type { DiscoveryReport, DiscoveredDependency } from "../discovery";
import type { EncryptedDataReport } from "../discovery/encrypted-data";

export interface RiskWeights {
  rsaDependency: number;
  sensitivity: number;
  keySizePenalty: number;
  exposureHint: number;
  complexity: number;
  /** Harvest-now-decrypt-later / confidentiality lifetime contribution. */
  hndlLifetime: number;
}

export const DEFAULT_WEIGHTS: RiskWeights = {
  rsaDependency: 0.25,
  sensitivity: 0.2,
  keySizePenalty: 0.15,
  exposureHint: 0.15,
  complexity: 0.1,
  hndlLifetime: 0.15,
};

export type RiskCategory =
  | "critical"
  | "high"
  | "medium"
  | "low"
  | "informational";

export function categorizeRisk(score: number): RiskCategory {
  if (score >= 85) return "critical";
  if (score >= 70) return "high";
  if (score >= 45) return "medium";
  if (score >= 25) return "low";
  return "informational";
}

export interface AssetRisk {
  dependencyId: string;
  score: number;
  category: RiskCategory;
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
  categoryDistribution: Record<RiskCategory, number>;
  encryptedDataOverlay?: {
    highHndlAssets: number;
    envelopeCandidates: number;
  };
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

function normalizeWeights(weights: RiskWeights): RiskWeights {
  const sum =
    weights.rsaDependency +
    weights.sensitivity +
    weights.keySizePenalty +
    weights.exposureHint +
    weights.complexity +
    weights.hndlLifetime;
  if (sum <= 0) return DEFAULT_WEIGHTS;
  return {
    rsaDependency: weights.rsaDependency / sum,
    sensitivity: weights.sensitivity / sum,
    keySizePenalty: weights.keySizePenalty / sum,
    exposureHint: weights.exposureHint / sum,
    complexity: weights.complexity / sum,
    hndlLifetime: weights.hndlLifetime / sum,
  };
}

export async function loadRiskWeights(filePath?: string): Promise<RiskWeights> {
  if (!filePath) return DEFAULT_WEIGHTS;
  const raw = JSON.parse(await fs.readFile(filePath, "utf8")) as Partial<RiskWeights>;
  return normalizeWeights({ ...DEFAULT_WEIGHTS, ...raw });
}

/**
 * Transparent, configurable scoring. A score is not a guarantee of security.
 */
export function assessDiscovery(
  report: DiscoveryReport,
  weights: RiskWeights = DEFAULT_WEIGHTS,
  encrypted?: EncryptedDataReport,
): AssessmentReport {
  const w = normalizeWeights(weights);

  const hndlByPath = new Map<string, number>();
  for (const asset of encrypted?.assets ?? []) {
    const score =
      asset.hndlRisk === "critical"
        ? 100
        : asset.hndlRisk === "high"
          ? 80
          : asset.hndlRisk === "medium"
            ? 50
            : 20;
    hndlByPath.set(asset.sourcePath, Math.max(hndlByPath.get(asset.sourcePath) ?? 0, score));
  }

  const assets: AssetRisk[] = report.dependencies.map((dep) => {
    const factors = {
      rsaDependency: dep.algorithm.startsWith("RSA") ? 90 : 35,
      sensitivity: sensitivityScore(dep.dataSensitivity),
      keySizePenalty: keySizePenalty(dep),
      exposureHint:
        dep.purpose === "tls" || dep.purpose === "certificate-auth" ? 75 : 45,
      complexity: Math.min(100, dep.integrationRisks.length * 25 + 20),
      hndlLifetime: hndlByPath.get(dep.sourcePath) ?? 35,
    };

    const score = Math.round(
      factors.rsaDependency * w.rsaDependency +
        factors.sensitivity * w.sensitivity +
        factors.keySizePenalty * w.keySizePenalty +
        factors.exposureHint * w.exposureHint +
        factors.complexity * w.complexity +
        factors.hndlLifetime * w.hndlLifetime,
    );

    const rationale = [
      `${dep.algorithm} used for ${dep.purpose}`,
      `Data sensitivity classified as ${dep.dataSensitivity}`,
      "RSA/ECC remain vulnerable to sufficiently capable quantum computers (HNDL risk for long-lived data).",
      `Weight profile: rsa=${w.rsaDependency.toFixed(2)} sensitivity=${w.sensitivity.toFixed(2)} hndl=${w.hndlLifetime.toFixed(2)}`,
    ];

    return {
      dependencyId: dep.id,
      score,
      category: categorizeRisk(score),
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

  const categoryDistribution: Record<RiskCategory, number> = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    informational: 0,
  };
  for (const a of assets) categoryDistribution[a.category] += 1;

  return {
    methodology:
      "Normalized weighted sum of RSA dependency, sensitivity, classical key size, exposure, integration complexity, and HNDL/lifetime signals. Configurable via RiskWeights JSON. Categories: critical≥85, high≥70, medium≥45, low≥25, else informational.",
    disclaimer:
      "Scores prioritize migration work; they are not assurances of cryptographic strength or compliance. Algorithm identification alone is not a complete vulnerability assessment.",
    weights: w,
    assets,
    organizationScore,
    quantumReadiness: Math.max(0, 100 - organizationScore),
    categoryDistribution,
    encryptedDataOverlay: encrypted
      ? {
          highHndlAssets: encrypted.summary.highHndl,
          envelopeCandidates: encrypted.summary.envelopeCandidates,
        }
      : undefined,
  };
}
