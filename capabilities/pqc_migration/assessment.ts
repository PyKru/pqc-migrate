/**
 * CRI-PQM assessment (risk posture / estate scoring) — SoT after
 * CRI-TRANSFORM-01-B43 leaf extract (TX-P5-PQM first reversible leaf).
 *
 * Extracted from `migration/assessment/index.ts` (compatibility re-export
 * retained at old path). Assessment ≠ execution ≠ production cutover.
 * Operator-selected risk posture is not a claim that RSA is classically
 * broken. Does not merge Model A/B inventories (ADR 0002). Holds unchanged.
 */

import { promises as fs } from "node:fs";
import type { DiscoveryReport, DiscoveredDependency } from "../../migration/discovery";
import type { EncryptedDataReport } from "../../migration/discovery/encrypted-data";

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

/**
 * Operator-selected urgency posture — not a claim that RSA is classically broken.
 * - baseline: quantum / HNDL default
 * - elevated: RSA-1024 + long-lived wraps prioritized
 * - emergency: all RSA key-transport & signature auth as immediate cutover candidates
 */
export type RiskPosture = "baseline" | "elevated" | "emergency";

export const RISK_POSTURES: readonly RiskPosture[] = [
  "baseline",
  "elevated",
  "emergency",
] as const;

/** Safe comms banners (skills/rsa-urgency-readiness). Always state posture is operator-selected. */
export const RISK_POSTURE_BANNERS: Record<RiskPosture, string> = {
  baseline:
    "RSA-2048 remains the public baseline for classical hardness; this tool prioritizes quantum / HNDL migration. Posture is operator-selected — not cryptographic proof that RSA is broken.",
  elevated:
    "Operator selected elevated posture: prioritize RSA-1024 and long-lived RSA key-transport for accelerated migration planning. This is not a claim that RSA-2048 is broken. Posture is operator-selected.",
  emergency:
    "Operator selected emergency posture: treat all RSA key-transport and signature authentication as immediate cutover candidates while private keys remain usable. This is not a claim that RSA-2048 is broken — verify external cryptanalysis evidence independently. Posture is operator-selected.",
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

export interface RsaUrgencyInventory {
  rsaTotal: number;
  rsa1024: number;
  rsa2048: number;
  keyTransport: number;
  backupWrap: number;
  databaseWrap: number;
  longRetentionEnvelopes: number;
  classicalTls: number;
  signatureAuth: number;
}

export interface RsaUrgencyTopAsset {
  dependencyId: string;
  algorithm: string;
  purpose: string;
  path: string;
  score: number;
  recommendedSequence: number;
}

/**
 * Executive one-pager: “What changes if classical RSA pressure rises”
 * (Wave 1 — skills/rsa-urgency-readiness).
 */
export interface RsaUrgencyBriefing {
  title: "What changes if classical RSA pressure rises";
  posture: RiskPosture;
  postureOperatorSelected: true;
  disclaimer: string;
  inventory: RsaUrgencyInventory;
  topAssets: RsaUrgencyTopAsset[];
  first72HourActions: string[];
}

export interface AssessmentReport {
  methodology: string;
  disclaimer: string;
  /** Operator-selected; never inferred as proof of a classical RSA break. */
  riskPosture: RiskPosture;
  /** Explicit banner: posture is operator-selected. */
  postureBanner: string;
  weights: RiskWeights;
  assets: AssetRisk[];
  organizationScore: number;
  quantumReadiness: number;
  categoryDistribution: Record<RiskCategory, number>;
  encryptedDataOverlay?: {
    highHndlAssets: number;
    envelopeCandidates: number;
  };
  /** Executive briefing for compressed classical-RSA timelines. */
  rsaUrgency: RsaUrgencyBriefing;
}

export interface AssessOptions {
  riskPosture?: RiskPosture;
}

export function parseRiskPosture(raw: string | undefined): RiskPosture {
  if (!raw || raw === "baseline") return "baseline";
  if (raw === "elevated" || raw === "emergency") return raw;
  throw new Error(
    `Invalid --posture "${raw}". Expected baseline | elevated | emergency.`,
  );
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

function isRsa(dep: DiscoveredDependency): boolean {
  return /RSA/i.test(dep.algorithm);
}

function isRsa1024(dep: DiscoveredDependency): boolean {
  if (!isRsa(dep)) return false;
  if (dep.keySize !== undefined && dep.keySize <= 1024) return true;
  return /1024/.test(dep.algorithm);
}

function isRsa2048(dep: DiscoveredDependency): boolean {
  if (!isRsa(dep)) return false;
  if (dep.keySize === 2048) return true;
  return /2048/.test(dep.algorithm) && !/1024|3072|4096/.test(dep.algorithm);
}

const LONG_LIVED_WRAP_PURPOSES = new Set<DiscoveredDependency["purpose"]>([
  "key-transport",
  "backup-encryption",
  "database-encryption",
  "data-encryption",
]);

function isLongLivedWrapPath(dep: DiscoveredDependency): boolean {
  return /backup|historical|archive|wrap|envelope|retention|kek|tde|keyring/i.test(
    dep.sourcePath,
  );
}

/** RSA used for key-transport / backup wrap / DB wrap / long-retention envelopes. */
export function isLongLivedRsaWrap(dep: DiscoveredDependency): boolean {
  if (!isRsa(dep)) return false;
  if (LONG_LIVED_WRAP_PURPOSES.has(dep.purpose)) return true;
  if (/OAEP|envelope|JWK-RSA|backup-wrap|KEK/i.test(dep.algorithm)) return true;
  return isLongLivedWrapPath(dep);
}

export function isClassicalOnlyTls(dep: DiscoveredDependency): boolean {
  return (
    (dep.purpose === "tls" || dep.purpose === "certificate-auth") &&
    (isRsa(dep) || /ECC|ECDSA|ECDH|X25519|classical/i.test(dep.algorithm))
  );
}

export function isRsaSignatureAuth(dep: DiscoveredDependency): boolean {
  if (!isRsa(dep)) return false;
  return (
    dep.purpose === "digital-signature" ||
    dep.purpose === "certificate-auth" ||
    dep.purpose === "code-signing" ||
    dep.purpose === "api-authentication" ||
    dep.purpose === "ca-infrastructure"
  );
}

/**
 * Additive urgency boost (0–40) applied after the weighted sum under elevated/emergency.
 * Does not auto-delete or auto-rotate keys.
 */
export function rsaUrgencyBoost(
  dep: DiscoveredDependency,
  posture: RiskPosture,
): { boost: number; reasons: string[] } {
  if (posture === "baseline") return { boost: 0, reasons: [] };

  const reasons: string[] = [];
  let boost = 0;

  if (posture === "elevated") {
    if (isRsa1024(dep)) {
      boost = Math.max(boost, 28);
      reasons.push("Elevated posture: RSA-1024 is prioritized for accelerated migration.");
    }
    if (isLongLivedRsaWrap(dep) && (isRsa2048(dep) || isRsa(dep))) {
      boost = Math.max(boost, 22);
      reasons.push(
        "Elevated posture: RSA key-transport / backup / DB / long-retention wrap prioritized.",
      );
    }
    if (isClassicalOnlyTls(dep) && isRsa(dep)) {
      boost = Math.max(boost, 14);
      reasons.push("Elevated posture: classical-only RSA TLS termination prioritized.");
    }
  } else {
    // emergency
    if (isRsa1024(dep)) {
      boost = Math.max(boost, 40);
      reasons.push("Emergency posture: RSA-1024 treated as immediate cutover candidate.");
    }
    if (isLongLivedRsaWrap(dep)) {
      boost = Math.max(boost, 36);
      reasons.push(
        "Emergency posture: RSA key-transport / wrap treated as immediate cutover candidate while private keys remain usable.",
      );
    }
    if (isRsaSignatureAuth(dep)) {
      boost = Math.max(boost, 34);
      reasons.push(
        "Emergency posture: RSA signature/certificate authentication treated as immediate cutover candidate.",
      );
    }
    if (isClassicalOnlyTls(dep) && isRsa(dep)) {
      boost = Math.max(boost, 30);
      reasons.push("Emergency posture: classical-only RSA TLS treated as immediate cutover candidate.");
    }
  }

  return { boost, reasons };
}

function buildInventory(deps: DiscoveredDependency[]): RsaUrgencyInventory {
  const rsa = deps.filter(isRsa);
  return {
    rsaTotal: rsa.length,
    rsa1024: deps.filter(isRsa1024).length,
    rsa2048: deps.filter(isRsa2048).length,
    keyTransport: rsa.filter((d) => d.purpose === "key-transport").length,
    backupWrap: rsa.filter((d) => d.purpose === "backup-encryption").length,
    databaseWrap: rsa.filter((d) => d.purpose === "database-encryption").length,
    longRetentionEnvelopes: deps.filter(isLongLivedRsaWrap).length,
    classicalTls: deps.filter((d) => isClassicalOnlyTls(d) && isRsa(d)).length,
    signatureAuth: deps.filter(isRsaSignatureAuth).length,
  };
}

const FIRST_72_HOUR_ACTIONS: string[] = [
  "Assess: run discovery + assess with elevated/emergency posture; export local report (JSON/HTML) for owners — do not claim RSA-2048 is classically broken without independent evidence.",
  "Rewrap pilots: authorize hybrid/ML-KEM rewrap drills for highest-scoring RSA key-transport, backup KEK, and DB wrap assets while private keys still work; retain legacy blobs.",
  "Dual-sign: plan ML-DSA dual-sign for RSA signature/API auth paths that ranked under this posture; do not auto-rotate production keys.",
  "Cert plan: inventory classical-only TLS terminations and RSA certs; sequence CA/client readiness — never auto-replace production certificates.",
];

function buildRsaUrgencyBriefing(
  report: DiscoveryReport,
  assets: AssetRisk[],
  posture: RiskPosture,
): RsaUrgencyBriefing {
  const byId = new Map(report.dependencies.map((d) => [d.id, d] as const));
  const topAssets: RsaUrgencyTopAsset[] = assets.slice(0, 10).map((a) => {
    const dep = byId.get(a.dependencyId);
    return {
      dependencyId: a.dependencyId,
      algorithm: dep?.algorithm ?? "unknown",
      purpose: dep?.purpose ?? "unknown",
      path: dep?.sourcePath ?? "",
      score: a.score,
      recommendedSequence: a.recommendedSequence,
    };
  });

  return {
    title: "What changes if classical RSA pressure rises",
    posture,
    postureOperatorSelected: true,
    disclaimer:
      "This briefing reflects an operator-selected risk posture for planning under compressed classical RSA timelines. It is not evidence that RSA-2048 is classically broken today.",
    inventory: buildInventory(report.dependencies),
    topAssets,
    first72HourActions: [...FIRST_72_HOUR_ACTIONS],
  };
}

/**
 * Transparent, configurable scoring. A score is not a guarantee of security.
 * Optional `riskPosture` boosts RSA urgency ranking without claiming a classical break.
 */
export function assessDiscovery(
  report: DiscoveryReport,
  weights: RiskWeights = DEFAULT_WEIGHTS,
  encrypted?: EncryptedDataReport,
  options: AssessOptions = {},
): AssessmentReport {
  const w = normalizeWeights(weights);
  const posture: RiskPosture = options.riskPosture ?? "baseline";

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
    const urgency = rsaUrgencyBoost(dep, posture);
    const factors = {
      rsaDependency: dep.algorithm.startsWith("RSA") ? 90 : 35,
      sensitivity: sensitivityScore(dep.dataSensitivity),
      keySizePenalty: keySizePenalty(dep),
      exposureHint:
        dep.purpose === "tls" || dep.purpose === "certificate-auth" ? 75 : 45,
      complexity: Math.min(100, dep.integrationRisks.length * 25 + 20),
      hndlLifetime: hndlByPath.get(dep.sourcePath) ?? 35,
      rsaUrgencyBoost: urgency.boost,
    };

    const weighted = Math.round(
      factors.rsaDependency * w.rsaDependency +
        factors.sensitivity * w.sensitivity +
        factors.keySizePenalty * w.keySizePenalty +
        factors.exposureHint * w.exposureHint +
        factors.complexity * w.complexity +
        factors.hndlLifetime * w.hndlLifetime,
    );
    const score = Math.min(100, weighted + urgency.boost);

    const rationale = [
      `${dep.algorithm} used for ${dep.purpose}`,
      `Data sensitivity classified as ${dep.dataSensitivity}`,
      "RSA/ECC remain vulnerable to sufficiently capable quantum computers (HNDL risk for long-lived data).",
      `Weight profile: rsa=${w.rsaDependency.toFixed(2)} sensitivity=${w.sensitivity.toFixed(2)} hndl=${w.hndlLifetime.toFixed(2)}`,
      `Risk posture: ${posture} (operator-selected)`,
      ...urgency.reasons,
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

  const postureBanner = RISK_POSTURE_BANNERS[posture];

  return {
    methodology:
      "Normalized weighted sum of RSA dependency, sensitivity, classical key size, exposure, integration complexity, and HNDL/lifetime signals, plus an additive rsaUrgencyBoost under elevated/emergency operator postures. Configurable via RiskWeights JSON and --posture. Categories: critical≥85, high≥70, medium≥45, low≥25, else informational. Posture is operator-selected — not proof of a classical RSA break.",
    disclaimer:
      "Scores prioritize migration work; they are not assurances of cryptographic strength or compliance. Algorithm identification alone is not a complete vulnerability assessment. This report does not claim RSA-2048 is classically broken today.",
    riskPosture: posture,
    postureBanner,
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
    rsaUrgency: buildRsaUrgencyBriefing(report, assets, posture),
  };
}
