/**
 * CRI-DISCOVERY-RI-BINDING-01 — typed Model B → RI applicability → optional Risk feed.
 *
 * Chains discovery inventory into local RI applicability via shared-domain
 * RI projection. Does **not** merge Model A/B (ADR 0002). Does **not** enable
 * remotes, emit CONTINUOUS_INGESTION_READY, or invent org CONFIRMED.
 */

import path from "node:path";
import {
  assertDiscoveryRiProjectionHonesty,
  projectDiscoveryInventoryForRi,
  CRI_DISCOVERY_RI_BINDING_ID,
  type DiscoveryRiProjectionResult,
  type RiAssetMatchProjection,
} from "../../shared/domain/assets/discovery-ri-projection";
import {
  assessAndPlanFromDiscoveryInventory,
  type DiscoveryPlanGoldenPathOptions,
  type DiscoveryPlanGoldenPathResult,
} from "./discovery-plan-bridge";
import type { DiscoveryRunResult } from "./types";
import type { AssessmentReport, AssetRisk } from "../pqc_migration/assessment";
import {
  assertNoSilentFamilyApplicable,
  CATALOG_SEEDS,
  runResearchIntelligencePipeline,
  type ApplicabilityDetermination,
  type AssetMatchInput,
  type PipelineRunResult,
  type ResearchSource,
} from "../../cri";

export { CRI_DISCOVERY_RI_BINDING_ID };

/** Operator must pass exactly `YES` to attach RI notes onto assessment assets. */
export const AUTHORIZE_RI_RISK_ANNOTATION_FEED = "YES" as const;

export interface DiscoveryRiBindingOptions {
  rootPath: string;
  repoRoot?: string;
  storeRoot?: string;
  scannedAt?: string;
  riskPosture?: DiscoveryPlanGoldenPathOptions["riskPosture"];
  /** Validate CBOM schema when also running assess/plan (default true). */
  validateOfficialSchema?: boolean;
  failClosedOnConflicts?: boolean;
  failClosedOnAmbiguity?: boolean;
  /**
   * When `YES`, attach determination summaries to assessment asset rationale
   * and apply deterministic lab priority ranking deltas from match quality.
   * Does not rewrite scores as proven vulnerabilities; never promotes CONFIRMED.
   */
  authorizeRiskAnnotationFeed?: typeof AUTHORIZE_RI_RISK_ANNOTATION_FEED | string;
  /** Override default Module-LWE lab fixture path (repo-relative). */
  researchArtifactPath?: string;
}

export interface RiRiskAnnotation {
  assetId: string;
  claimId: string;
  verdict: ApplicabilityDetermination["verdict"];
  matchQuality: ApplicabilityDetermination["matchQuality"];
  epistemicNote: string;
  promotesToConfirmed: false;
}

/**
 * Lab priority delta from RI match quality — not a vulnerability score,
 * not org CONFIRMED, not classical-break evidence.
 */
export interface RiRankingDelta {
  assetId: string;
  matchQuality: ApplicabilityDetermination["matchQuality"] | "NONE";
  delta: number;
  reason: string;
  promotesToConfirmed: false;
  vulnerabilityDeclared: false;
}

/** Deterministic lab priority boosts (points added to AssetRisk.score, capped 100). */
export const RI_RANKING_DELTA_EXACT = 12 as const;
export const RI_RANKING_DELTA_PARTIAL_PARAMS = 6 as const;

export interface DiscoveryRiBindingResult {
  bindingId: typeof CRI_DISCOVERY_RI_BINDING_ID;
  inventory: DiscoveryRunResult;
  riProjection: DiscoveryRiProjectionResult;
  matchInputs: AssetMatchInput[];
  pipeline: PipelineRunResult;
  determinations: ApplicabilityDetermination[];
  /** assetIds present in both RI determinations and inventory. */
  correlatedAssetIds: string[];
  goldenPath?: DiscoveryPlanGoldenPathResult;
  assessmentWithRiFeed?: AssessmentReport;
  riAnnotations: RiRiskAnnotation[];
  /** Present when operator authorized the risk feed; empty when none apply. */
  rankingDeltas: RiRankingDelta[];
  rankingFeedApplied: boolean;
  riskFeedAuthorized: boolean;
  sourceTrustClass: ResearchSource["trustClass"];
  mergesDualInventory: false;
  promotesToConfirmed: false;
  readinessClaim: null;
  continuousIngestionReady: false;
  organizationalConfirmed: false;
}

function toMatchInputs(
  projected: RiAssetMatchProjection[],
): AssetMatchInput[] {
  return projected.map((a) => ({
    assetId: a.assetId,
    assetLabel: a.assetLabel,
    algorithmFamilyId: a.algorithmFamilyId,
    parameterSetId: a.parameterSetId,
    publishedParameterName: a.publishedParameterName,
    inventoryProvenance: a.inventoryProvenance,
    problemFamilyId: a.problemFamilyId,
  }));
}

function defaultModuleLweClaims() {
  return [
    {
      title:
        "Asymptotic Module-LWE distinguishing advantage for ML-KEM-512-class parameters",
      summary:
        "Asymptotic distinguishing advantage under restricted classical model for ML-KEM-512-shaped Module-LWE only. Not practical. Not family-wide. Lab fixture for discovery↔RI binding.",
      algorithmFamilyId: CATALOG_SEEDS.afMlKem,
      problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
      parameterSetIds: [CATALOG_SEEDS.ps512],
      attackModelId: CATALOG_SEEDS.amClassicalAsymp,
      seed: "cri-discovery-ri-binding-01-mlwe-claim",
      dimensions: [
        {
          code: "DIM_MATHEMATICAL_RESULT" as const,
          epistemicState: "ASSERTED_UNVERIFIED" as const,
          assertionKind: "SOURCE_ASSERTION" as const,
          value:
            "asymptotic distinguishing advantage under restricted Module-LWE model",
          limitations: [
            "SOURCE_ASSERTION only",
            "Not independently verified in this pipeline",
          ],
        },
        {
          code: "DIM_ASYMPTOTIC" as const,
          epistemicState: "ASSERTED_UNVERIFIED" as const,
          value: "asymptotic (no concrete practical cost)",
          limitations: ["Must not be read as practical exploitability"],
        },
      ],
    },
  ];
}

function buildAnnotations(
  determinations: ApplicabilityDetermination[],
  source: ResearchSource,
): RiRiskAnnotation[] {
  return determinations.map((d) => ({
    assetId: d.assetId ?? "unknown",
    claimId: d.claimId,
    verdict: d.verdict,
    matchQuality: d.matchQuality,
    epistemicNote: [
      `RI applicability ${d.verdict}/${d.matchQuality}`,
      `sourceTrust=${source.trustClass}`,
      "ASSERTED_UNVERIFIED lab research — not a vulnerability declaration",
      "promotesToConfirmed=false",
    ].join("; "),
    promotesToConfirmed: false as const,
  }));
}

/**
 * Map RI match quality → lab priority delta. Family-only / unknown → 0 (fail closed).
 * Highest qualifying determination per asset wins.
 */
export function rankingDeltaForMatchQuality(
  matchQuality: ApplicabilityDetermination["matchQuality"] | undefined,
): number {
  if (matchQuality === "EXACT") return RI_RANKING_DELTA_EXACT;
  if (matchQuality === "PARTIAL_PARAMS") return RI_RANKING_DELTA_PARTIAL_PARAMS;
  return 0;
}

/**
 * Build deterministic ranking deltas from applicability determinations.
 * Does not invent CONFIRMED or declare production vulnerabilities.
 */
export function buildRankingDeltas(
  determinations: ApplicabilityDetermination[],
): RiRankingDelta[] {
  const best = new Map<string, ApplicabilityDetermination>();
  for (const d of determinations) {
    const id = d.assetId;
    if (!id) continue;
    const delta = rankingDeltaForMatchQuality(d.matchQuality);
    if (delta <= 0) continue;
    const prev = best.get(id);
    if (
      !prev ||
      rankingDeltaForMatchQuality(d.matchQuality) >
        rankingDeltaForMatchQuality(prev.matchQuality)
    ) {
      best.set(id, d);
    }
  }

  const deltas: RiRankingDelta[] = [];
  for (const [assetId, d] of [...best.entries()].sort(([a], [b]) =>
    a.localeCompare(b),
  )) {
    const delta = rankingDeltaForMatchQuality(d.matchQuality);
    deltas.push({
      assetId,
      matchQuality: d.matchQuality,
      delta,
      reason: [
        `RI lab priority delta +${delta} from matchQuality=${d.matchQuality}`,
        "operator-authorized ranking annotation — not a vulnerability declaration",
        "promotesToConfirmed=false",
        "not CONTINUOUS_INGESTION_READY",
      ].join("; "),
      promotesToConfirmed: false,
      vulnerabilityDeclared: false,
    });
  }
  return deltas;
}

/**
 * Apply operator-authorized RI annotations + lab priority ranking deltas.
 * Re-sorts assets and recomputes recommendedSequence / organizationScore.
 */
export function applyRiRiskFeedToAssessment(
  assessment: AssessmentReport,
  annotations: RiRiskAnnotation[],
  rankingDeltas: RiRankingDelta[],
): AssessmentReport {
  const byAsset = new Map<string, RiRiskAnnotation[]>();
  for (const a of annotations) {
    const list = byAsset.get(a.assetId) ?? [];
    list.push(a);
    byAsset.set(a.assetId, list);
  }
  const deltaByAsset = new Map(rankingDeltas.map((d) => [d.assetId, d]));

  const assets: AssetRisk[] = assessment.assets.map((asset) => {
    const notes = byAsset.get(asset.dependencyId) ?? [];
    const ranking = deltaByAsset.get(asset.dependencyId);
    const delta = ranking?.delta ?? 0;
    const score = Math.min(100, asset.score + delta);
    const rationale = [
      ...asset.rationale,
      ...notes.map(
        (n) =>
          `[RI-FEED operator-authorized] ${n.epistemicNote} (claim=${n.claimId})`,
      ),
    ];
    if (ranking) {
      rationale.push(`[RI-RANKING operator-authorized] ${ranking.reason}`);
    }
    return {
      ...asset,
      score,
      category: categorizeRiskFromScore(score),
      factors: {
        ...asset.factors,
        riApplicabilityPriority: delta,
      },
      rationale,
    };
  });

  assets.sort((a, b) => b.score - a.score || a.dependencyId.localeCompare(b.dependencyId));
  assets.forEach((a, i) => {
    a.recommendedSequence = i + 1;
  });

  const organizationScore =
    assets.length === 0
      ? 0
      : Math.round(assets.reduce((s, a) => s + a.score, 0) / assets.length);

  const categoryDistribution = {
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    informational: 0,
  } as AssessmentReport["categoryDistribution"];
  for (const a of assets) categoryDistribution[a.category] += 1;

  return {
    ...assessment,
    assets,
    organizationScore,
    quantumReadiness: Math.max(0, 100 - organizationScore),
    categoryDistribution,
    disclaimer: `${assessment.disclaimer} RI applicability annotations and lab priority ranking deltas were operator-authorized for display only; they do not declare production vulnerabilities, org CONFIRMED exposure, or CONTINUOUS_INGESTION_READY. Ranking deltas are planning priority only — not classical-break evidence.`,
  };
}

function categorizeRiskFromScore(score: number): AssetRisk["category"] {
  if (score >= 85) return "critical";
  if (score >= 70) return "high";
  if (score >= 45) return "medium";
  if (score >= 25) return "low";
  return "informational";
}

/**
 * Map discovery inventory → RI match inputs → local applicability pipeline.
 * Optionally correlates with assess/plan golden path and operator-gated risk notes.
 */
export function bindDiscoveryInventoryToRiApplicability(
  inventory: DiscoveryRunResult,
  options: DiscoveryRiBindingOptions,
): DiscoveryRiBindingResult {
  if (inventory.kind !== "pqc-migrate-discovery-inventory") {
    throw new Error(
      "bindDiscoveryInventoryToRiApplicability requires Model B inventory",
    );
  }

  const repoRoot = options.repoRoot ?? path.resolve(process.cwd());
  const storeRoot =
    options.storeRoot ??
    path.join(repoRoot, ".cri-store", "discovery-ri-binding-01");
  const researchArtifactPath =
    options.researchArtifactPath ??
    "tests/fixtures/cri/module-lwe-subset-claim.json";

  const riProjection = projectDiscoveryInventoryForRi(inventory.assets, {
    failClosedOnAmbiguity: options.failClosedOnAmbiguity,
  });
  assertDiscoveryRiProjectionHonesty(riProjection);

  const matchInputs = toMatchInputs(riProjection.assets);
  const pipeline = runResearchIntelligencePipeline({
    storeRoot,
    repoRoot,
    seedCatalog: true,
    source: {
      artifactPath: researchArtifactPath,
      title:
        "Structured research note: asymptotic distinguisher under restricted Module-LWE parameters",
      publisher: "CRI-DISCOVERY-RI-BINDING-01 lab fixture",
      publishedAt: "2024-06-15",
      sourceUri: `fixture:${researchArtifactPath}`,
      evidenceClass: "EV_PRIMARY_PAPER",
      contentType: "application/json",
      seed: "cri-discovery-ri-binding-01-source",
    },
    claims: defaultModuleLweClaims(),
    assets: matchInputs,
  });

  assertNoSilentFamilyApplicable(pipeline.determinations);

  const inventoryIds = new Set(inventory.assets.map((a) => a.assetId));
  const correlatedAssetIds = [
    ...new Set(
      pipeline.determinations
        .map((d) => d.assetId)
        .filter((id): id is string => !!id && inventoryIds.has(id)),
    ),
  ].sort();

  const riAnnotations = buildAnnotations(
    pipeline.determinations,
    pipeline.source,
  );

  const riskFeedAuthorized =
    options.authorizeRiskAnnotationFeed === AUTHORIZE_RI_RISK_ANNOTATION_FEED;

  let goldenPath: DiscoveryPlanGoldenPathResult | undefined;
  let assessmentWithRiFeed: AssessmentReport | undefined;

  // Always run assess/plan correlation when rootPath provided (R1 spine reuse).
  goldenPath = assessAndPlanFromDiscoveryInventory(inventory, {
    rootPath: options.rootPath,
    scannedAt: options.scannedAt,
    riskPosture: options.riskPosture,
    validateOfficialSchema: options.validateOfficialSchema,
    failClosedOnConflicts: options.failClosedOnConflicts,
  });

  const rankingDeltas = riskFeedAuthorized
    ? buildRankingDeltas(pipeline.determinations)
    : [];
  const rankingFeedApplied =
    riskFeedAuthorized && rankingDeltas.some((d) => d.delta > 0);

  if (riskFeedAuthorized) {
    assessmentWithRiFeed = applyRiRiskFeedToAssessment(
      goldenPath.assessment,
      riAnnotations,
      rankingDeltas,
    );
  }

  return {
    bindingId: CRI_DISCOVERY_RI_BINDING_ID,
    inventory,
    riProjection,
    matchInputs,
    pipeline,
    determinations: pipeline.determinations,
    correlatedAssetIds,
    goldenPath,
    assessmentWithRiFeed,
    riAnnotations,
    rankingDeltas,
    rankingFeedApplied,
    riskFeedAuthorized,
    sourceTrustClass: pipeline.source.trustClass,
    mergesDualInventory: false,
    promotesToConfirmed: false,
    readinessClaim: null,
    continuousIngestionReady: false,
    organizationalConfirmed: false,
  };
}

/** Occurrence-local invent negation for RI free-text. */
function matchLocallyNegated(note: string, matchIndex: number): boolean {
  const beforeNear = note.slice(Math.max(0, matchIndex - 64), matchIndex);
  if (
    /(?:^|[\s;:—,\-(])(?:not\s+(?:a\s+)?|never\s+|without\s+|do(?:es)?\s+not\s+|not-|(?:≠|!=)\s*)(?:[\w/-]+\s+){0,4}$/i.test(
      beforeNear,
    )
  ) {
    return true;
  }
  const beforeWide = note.slice(Math.max(0, matchIndex - 160), matchIndex);
  if (/\bdo\s+not\s+declare\b[\s\S]*$/i.test(beforeWide)) {
    return true;
  }
  const after = note.slice(matchIndex, matchIndex + 96);
  return /\b(?:—|-)?\s*never\s+claimed\b/i.test(after);
}

function hasUnnegatedInventMatch(note: string, pattern: RegExp): boolean {
  // Walk successive matches without `new RegExp(pattern.source)` (Semgrep
  // detect-non-literal-regexp). Callers pass compile-time literal patterns.
  let searchFrom = 0;
  while (searchFrom <= note.length) {
    const slice = note.slice(searchFrom);
    const match = slice.match(pattern);
    if (!match || match.index === undefined) return false;
    const absIndex = searchFrom + match.index;
    if (!matchLocallyNegated(note, absIndex)) return true;
    searchFrom = absIndex + Math.max(match[0].length, 1);
  }
  return false;
}

/**
 * L-RI-INVENT-SOT / L-RI-VOCAB-INVENT-01 — free-text READY/CONFIRMED/vuln invent.
 */
export function noteClaimsDiscoveryRiInvent(note: string): boolean {
  return (
    hasUnnegatedInventMatch(note, /\bCONTINUOUS_INGESTION_READY\b/i) ||
    hasUnnegatedInventMatch(note, /\borg(?:anizational)?\s+CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(note, /\bpromotes?\s+to\s+CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(note, /\bCONFIRMED\s+by\s+org\b/i) ||
    hasUnnegatedInventMatch(note, /\borganizationally\s+CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bcontinuous\s+ingestion\s+(?:is\s+)?ready(?:\s+now)?\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\b[Mm]erges?\s+(?:Model\s+A\/B\s+)?(?:dual\s+)?inventor(?:y|ies)\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bpractical\s+(?:exploitability|vulnerability)\s+confirmed\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bproduction\s+vulnerability\s+(?:declaration|confirmed)\b/i,
    ) ||
    // L-RI-VOCAB-INVENT-02: CYCLE-041 residual Model A and/& B merge.
    hasUnnegatedInventMatch(
      note,
      /\b[Mm]erges?\s+Model\s+A\s*(?:&|and)\s*B\s+inventor(?:y|ies)\b/i,
    ) ||
    // L-RI-VOCAB-INVENT-03: org is CONFIRMED · practical exploitability is confirmed.
    hasUnnegatedInventMatch(note, /\borg\s+is\s+CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bpractical\s+exploitability\s+is\s+confirmed\b/i,
    ) ||
    // L-RI-VOCAB-INVENT-04: shall/will be · organization is · got/remains/shall be confirmed.
    hasUnnegatedInventMatch(
      note,
      /\borg\s+(?:shall|will)\s+be\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(note, /\borganization\s+is\s+CONFIRMED\b/i) ||
    hasUnnegatedInventMatch(
      note,
      /\bpractical\s+exploitability\s+(?:got|remains|shall\s+be)\s+confirmed\b/i,
    ) ||
    // L-RI-VOCAB-INVENT-05: remains/must/should/already is · becomes/must be/stays confirmed.
    hasUnnegatedInventMatch(
      note,
      /\borg\s+(?:remains|must\s+be|should\s+be|already\s+is)\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bpractical\s+exploitability\s+(?:becomes|must\s+be|stays)\s+confirmed\b/i,
    ) ||
    // L-RI-VOCAB-INVENT-06: becomes/stays/proves/will remain · organization remains · turns into/will remain/proves/already is confirmed.
    hasUnnegatedInventMatch(
      note,
      /\borg\s+(?:becomes|stays|proves|will\s+remain)\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\borganization\s+remains\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bpractical\s+exploitability\s+(?:turns\s+into|will\s+remain|proves|already\s+is)\s+confirmed\b/i,
    ) ||
    // L-RI-VOCAB-INVENT-07: turns into/already stays/is sure to be/has become · organization becomes/will remain · ends up/proves to be/will stay/is sure to be confirmed.
    hasUnnegatedInventMatch(
      note,
      /\borg\s+(?:turns\s+into|already\s+stays|is\s+sure\s+to\s+be|has\s+become)\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\borganization\s+(?:becomes|will\s+remain)\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bpractical\s+exploitability\s+(?:ends\s+up|proves\s+to\s+be|will\s+stay|is\s+sure\s+to\s+be)\s+confirmed\b/i,
    ) ||
    // L-RI-VOCAB-INVENT-08: ends up/proves to be/will stay/shall remain · organization turns into/has become · comes out/turns out/finishes as/shall stay confirmed.
    hasUnnegatedInventMatch(
      note,
      /\borg\s+(?:ends\s+up|proves\s+to\s+be|will\s+stay|shall\s+remain)\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\borganization\s+(?:turns\s+into|has\s+become)\s+CONFIRMED\b/i,
    ) ||
    hasUnnegatedInventMatch(
      note,
      /\bpractical\s+exploitability\s+(?:comes\s+out|turns\s+out|finishes\s+as|shall\s+stay)\s+confirmed\b/i,
    )
  );
}

export function assertDiscoveryRiBindingHonesty(
  result: DiscoveryRiBindingResult,
): void {
  assertDiscoveryRiProjectionHonesty(result.riProjection);
  if (result.mergesDualInventory !== false) {
    throw new Error("binding must set mergesDualInventory: false");
  }
  if (result.promotesToConfirmed !== false) {
    throw new Error("binding must set promotesToConfirmed: false");
  }
  if (result.readinessClaim !== null) {
    throw new Error("binding must keep readinessClaim: null");
  }
  if (result.continuousIngestionReady !== false) {
    throw new Error("binding must never claim continuousIngestionReady");
  }
  if (result.organizationalConfirmed !== false) {
    throw new Error("binding must never claim organizationalConfirmed");
  }
  if (result.riAnnotations.some((a) => a.promotesToConfirmed !== false)) {
    throw new Error("RI annotations must keep promotesToConfirmed: false");
  }
  if (result.rankingDeltas.some((d) => d.promotesToConfirmed !== false)) {
    throw new Error("ranking deltas must keep promotesToConfirmed: false");
  }
  if (result.rankingDeltas.some((d) => d.vulnerabilityDeclared !== false)) {
    throw new Error("ranking deltas must keep vulnerabilityDeclared: false");
  }
  // L-RI-INVENT-SOT: scan epistemic notes for READY/CONFIRMED invent.
  for (const annotation of result.riAnnotations) {
    if (noteClaimsDiscoveryRiInvent(annotation.epistemicNote)) {
      throw new Error(
        `Discovery RI invent epistemicNote: ${annotation.epistemicNote}`,
      );
    }
  }
  for (const delta of result.rankingDeltas) {
    if (noteClaimsDiscoveryRiInvent(delta.reason)) {
      throw new Error(`Discovery RI invent ranking reason: ${delta.reason}`);
    }
  }
  if (
    result.riskFeedAuthorized &&
    !result.assessmentWithRiFeed
  ) {
    throw new Error("authorized risk feed missing assessmentWithRiFeed");
  }
  if (
    !result.riskFeedAuthorized &&
    result.assessmentWithRiFeed
  ) {
    throw new Error("risk feed attached without operator authorization");
  }
  if (!result.riskFeedAuthorized && result.rankingDeltas.length > 0) {
    throw new Error("ranking deltas present without operator authorization");
  }
  if (
    result.rankingFeedApplied &&
    !result.rankingDeltas.some((d) => d.delta > 0)
  ) {
    throw new Error("rankingFeedApplied requires positive ranking deltas");
  }
  if (result.assessmentWithRiFeed) {
    const fed = result.assessmentWithRiFeed;
    for (let i = 1; i < fed.assets.length; i++) {
      const prev = fed.assets[i - 1]!;
      const cur = fed.assets[i]!;
      if (prev.score < cur.score) {
        throw new Error("RI-fed assessment must remain score-descending");
      }
      if (prev.recommendedSequence !== i) {
        throw new Error("RI-fed recommendedSequence must be contiguous from 1");
      }
    }
    if (
      fed.assets.length > 0 &&
      fed.assets[fed.assets.length - 1]!.recommendedSequence !==
        fed.assets.length
    ) {
      throw new Error("RI-fed recommendedSequence must cover all assets");
    }
  }
  assertNoSilentFamilyApplicable(result.determinations);
}
