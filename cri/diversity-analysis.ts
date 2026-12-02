/**
 * CRI-03 Cryptographic Diversity Intelligence (`CRYPTO-DIVERSITY-INTEL`).
 *
 * Identifies foundation concentration and shared-assumption clusters under the
 * existing CRI shared research model. Normative rule:
 * **Different algorithm names ≠ mathematical independence.**
 *
 * Does not authorize CRI-04/05, claim A1 custody complete, or invent org risk
 * acceptance. Analysis is taxonomy/evidence structuring — not math validation.
 */
import { newSrmId } from "./ids";
import {
  CRI03_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
  CRI03_A1_CUSTODY_STATUS,
  CRI03_CAPABILITY,
  CRI03_ENGINEERING_SLICE,
  CRI03_NON_CLAIMS,
} from "./cri-03-authorization";
import { CATALOG_SEEDS, ensureFoundationTaxonomy } from "./catalog";
import type { CriResearchStore } from "./store";
import type {
  FoundationClassCode,
  RecordLifecycle,
  StructureClass,
} from "./types";

export type ConcentrationRiskLevel =
  | "LOW"
  | "MODERATE"
  | "HIGH"
  | "CRITICAL"
  | "INSUFFICIENT_DATA";

export type StandardizationMaturity =
  | "STANDARDIZED"
  | "CANDIDATE"
  | "EXPERIMENTAL"
  | "UNKNOWN";

export type DiversityGraphNodeKind =
  | "algorithmFamily"
  | "parameterSet"
  | "securityAssumption"
  | "problemFamily"
  | "mathematicalFoundation"
  | "attackModel"
  | "inventoryAsset";

export type DiversityGraphRelation =
  | "USES_FAMILY"
  | "RELIES_ON_ASSUMPTION"
  | "IN_PROBLEM_FAMILY"
  | "IN_FOUNDATION"
  | "ATTACK_MODEL"
  | "DEPLOYED_AS"
  | "SHARES_ASSUMPTION_CLUSTER";

export interface DiversityGraphNode {
  id: string;
  kind: DiversityGraphNodeKind;
  label: string;
  meta?: Record<string, string | number | boolean | undefined>;
}

export interface DiversityGraphEdge {
  fromId: string;
  toId: string;
  relation: DiversityGraphRelation;
}

export interface SharedAssumptionCluster {
  clusterKey: string;
  assumptionIds: string[];
  problemFamilyId: string;
  problemFamilyName: string;
  foundationId: string;
  foundationClassCode: FoundationClassCode;
  algorithmFamilyIds: string[];
  algorithmFamilyNames: string[];
  attackModelIds: string[];
  /** ≥2 differently named families share the same problem-family / foundation. */
  nameDiversityWithoutMathIndependence: boolean;
  explanation: string;
}

export interface FoundationConcentration {
  foundationId: string;
  foundationClassCode: FoundationClassCode;
  foundationName: string;
  algorithmFamilyCount: number;
  parameterSetCount: number;
  inventoryAssetCount: number;
  shareOfCatalogFamilies: number;
  shareOfInventoryAssets: number;
}

export interface AlternativeFamilyAssessment {
  presentClassCodes: FoundationClassCode[];
  absentRecommendedClassCodes: FoundationClassCode[];
  notes: string[];
}

export interface StandardizationMaturityRecord {
  algorithmFamilyId: string;
  algorithmFamilyName: string;
  maturity: StandardizationMaturity;
  rationale: string;
}

export interface DiversityMetrics {
  distinctAlgorithmFamilyNames: number;
  distinctFoundations: number;
  distinctProblemFamilies: number;
  distinctStructureClasses: number;
  algorithmNameDiversityRatio: number;
  mathematicalFoundationDiversityRatio: number;
  /** Positive when name diversity exceeds foundation diversity (independence fallacy signal). */
  nameVsFoundationDivergence: number;
  inventoryAssetCount: number;
}

export interface DiversityAnalysis {
  id: string;
  engineeringSlice: typeof CRI03_ENGINEERING_SLICE;
  capability: typeof CRI03_CAPABILITY;
  createdAt: string;
  scope: "catalog" | "inventory" | "catalog+inventory";
  graph: { nodes: DiversityGraphNode[]; edges: DiversityGraphEdge[] };
  foundationConcentrations: FoundationConcentration[];
  sharedAssumptionClusters: SharedAssumptionCluster[];
  metrics: DiversityMetrics;
  concentrationRisk: ConcentrationRiskLevel;
  concentrationReasons: string[];
  alternativeFamilies: AlternativeFamilyAssessment;
  standardizationMaturity: StandardizationMaturityRecord[];
  explanations: string[];
  gaps: string[];
  warnings: string[];
  independenceFallacyDetected: boolean;
  a1CustodyStatus: typeof CRI03_A1_CUSTODY_STATUS;
  a1CryptographicCustodyComplete: typeof CRI03_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE;
  nonClaims: typeof CRI03_NON_CLAIMS;
  lifecycle: RecordLifecycle;
}

export interface DiversityAnalysisInput {
  /** Include ACTIVE inventory bindings in footprint / concentration. Default true. */
  includeInventory?: boolean;
  /** Optional subject filter — algorithm family ids to analyze (default: all). */
  algorithmFamilyIds?: string[];
  seed?: string;
  persist?: boolean;
}

/** PQC public-key foundations useful as diversity alternatives (excludes SYM). */
const RECOMMENDED_ALT_FOUNDATIONS: FoundationClassCode[] = [
  "LATTICE",
  "CODE",
  "HASH",
  "MQ",
  "ISOGENY",
];

const KNOWN_STANDARDIZED = new Set([
  CATALOG_SEEDS.afMlKem,
  CATALOG_SEEDS.afMlDsa,
]);

function maturityForFamily(
  familyId: string,
  name: string,
  constructionKind?: string,
): StandardizationMaturityRecord {
  if (KNOWN_STANDARDIZED.has(familyId as typeof CATALOG_SEEDS.afMlKem)) {
    return {
      algorithmFamilyId: familyId,
      algorithmFamilyName: name,
      maturity: "STANDARDIZED",
      rationale: "NIST FIPS standardized family identity in catalog seeds",
    };
  }
  if (/slh-dsa|sphincs|mceliece|bike|hqc/i.test(name)) {
    return {
      algorithmFamilyId: familyId,
      algorithmFamilyName: name,
      maturity: "STANDARDIZED",
      rationale: "Name matches a known standardized / selected PQC family label",
    };
  }
  if (constructionKind === "GENERIC" || /generic|unstructured/i.test(name)) {
    return {
      algorithmFamilyId: familyId,
      algorithmFamilyName: name,
      maturity: "EXPERIMENTAL",
      rationale: "Generic / research family — not a deployment standard identity",
    };
  }
  return {
    algorithmFamilyId: familyId,
    algorithmFamilyName: name,
    maturity: "UNKNOWN",
    rationale: "No standardization maturity asserted beyond catalog metadata",
  };
}

function clamp01(n: number): number {
  if (!Number.isFinite(n) || n < 0) return 0;
  if (n > 1) return 1;
  return n;
}

function scoreConcentration(args: {
  foundationCount: number;
  maxFoundationShare: number;
  independenceFallacy: boolean;
  familyCount: number;
  inventoryCount: number;
}): { level: ConcentrationRiskLevel; reasons: string[] } {
  const reasons: string[] = [];
  if (args.familyCount === 0) {
    return {
      level: "INSUFFICIENT_DATA",
      reasons: ["No algorithm families in analysis scope"],
    };
  }
  if (args.foundationCount <= 1 && args.maxFoundationShare >= 0.99) {
    reasons.push(
      "All in-scope algorithm families collapse to a single mathematical foundation class",
    );
  }
  if (args.maxFoundationShare >= 0.75) {
    reasons.push(
      `Dominant foundation share=${(args.maxFoundationShare * 100).toFixed(0)}% of catalog families`,
    );
  }
  if (args.independenceFallacy) {
    reasons.push(
      "Independence fallacy: differently named algorithms share problem-family / foundation assumptions",
    );
  }
  if (args.inventoryCount > 0 && args.foundationCount <= 1) {
    reasons.push(
      "Inventory footprint is concentrated on a single mathematical foundation",
    );
  }

  let level: ConcentrationRiskLevel = "LOW";
  if (args.foundationCount <= 1 && args.independenceFallacy) {
    level = "CRITICAL";
  } else if (args.foundationCount <= 1 || args.maxFoundationShare >= 0.85) {
    level = "HIGH";
  } else if (args.maxFoundationShare >= 0.6 || args.independenceFallacy) {
    level = "MODERATE";
  }

  if (reasons.length === 0) {
    reasons.push("Multiple foundations present without dominant single-foundation collapse");
  }
  return { level, reasons };
}

/**
 * Build algorithm/parameter → assumption → problem-family → foundation graph
 * and score concentration / shared-assumption risk.
 */
export function analyzeCryptographicDiversity(
  store: CriResearchStore,
  input: DiversityAnalysisInput = {},
): DiversityAnalysis {
  ensureFoundationTaxonomy(store);
  const snap = store.get();
  const includeInventory = input.includeInventory !== false;
  const createdAt = new Date().toISOString();

  const familyFilter = input.algorithmFamilyIds
    ? new Set(input.algorithmFamilyIds)
    : null;

  const families = Object.values(snap.algorithmFamilies).filter((f) =>
    familyFilter ? familyFilter.has(f.id) : true,
  );

  const nodes = new Map<string, DiversityGraphNode>();
  const edges: DiversityGraphEdge[] = [];
  const addNode = (n: DiversityGraphNode) => {
    if (!nodes.has(n.id)) nodes.set(n.id, n);
  };
  const addEdge = (e: DiversityGraphEdge) => {
    edges.push(e);
  };

  const structureClasses = new Set<StructureClass>();
  const foundationIds = new Set<string>();
  const problemFamilyIds = new Set<string>();
  const familyIds: string[] = [];

  for (const af of families) {
    familyIds.push(af.id);
    addNode({
      id: af.id,
      kind: "algorithmFamily",
      label: af.name,
      meta: {
        foundationId: af.foundationId,
        problemFamilyId: af.problemFamilyId,
        constructionKind: af.constructionKind,
      },
    });

    const pf = snap.problemFamilies[af.problemFamilyId];
    if (pf) {
      problemFamilyIds.add(pf.id);
      addNode({
        id: pf.id,
        kind: "problemFamily",
        label: pf.name,
        meta: { foundationId: pf.foundationId },
      });
      addEdge({
        fromId: af.id,
        toId: pf.id,
        relation: "IN_PROBLEM_FAMILY",
      });
    }

    const foundation =
      snap.foundations[af.foundationId] ??
      (pf ? snap.foundations[pf.foundationId] : undefined);
    if (foundation) {
      foundationIds.add(foundation.id);
      addNode({
        id: foundation.id,
        kind: "mathematicalFoundation",
        label: foundation.name,
        meta: { classCode: foundation.classCode },
      });
      addEdge({
        fromId: af.id,
        toId: foundation.id,
        relation: "IN_FOUNDATION",
      });
      if (pf) {
        addEdge({
          fromId: pf.id,
          toId: foundation.id,
          relation: "IN_FOUNDATION",
        });
      }
    }

    const relatedAssumptions = Object.values(snap.assumptions).filter(
      (a) => a.problemFamilyId === af.problemFamilyId,
    );
    for (const sa of relatedAssumptions) {
      addNode({
        id: sa.id,
        kind: "securityAssumption",
        label: sa.name,
        meta: {
          problemFamilyId: sa.problemFamilyId,
          attackModelId: sa.attackModelId,
        },
      });
      addEdge({
        fromId: af.id,
        toId: sa.id,
        relation: "RELIES_ON_ASSUMPTION",
      });
      if (sa.attackModelId && snap.attackModels[sa.attackModelId]) {
        const am = snap.attackModels[sa.attackModelId]!;
        addNode({
          id: am.id,
          kind: "attackModel",
          label: am.name,
          meta: {
            classical: am.classical,
            quantum: am.quantum,
            concrete: am.concrete,
            asymptotic: am.asymptotic,
          },
        });
        addEdge({
          fromId: sa.id,
          toId: am.id,
          relation: "ATTACK_MODEL",
        });
      }
    }
  }

  const parameterSets = Object.values(snap.parameterSets).filter(
    (ps) =>
      ps.lifecycle === "ACTIVE" &&
      (familyFilter ? familyFilter.has(ps.algorithmFamilyId) : true),
  );
  for (const ps of parameterSets) {
    structureClasses.add(ps.structureClass);
    addNode({
      id: ps.id,
      kind: "parameterSet",
      label: ps.publishedName,
      meta: {
        algorithmFamilyId: ps.algorithmFamilyId,
        problemFamilyId: ps.problemFamilyId,
        structureClass: ps.structureClass,
        moduleRank: ps.moduleRank,
        ringDegree: ps.ringDegree,
      },
    });
    addEdge({
      fromId: ps.id,
      toId: ps.algorithmFamilyId,
      relation: "USES_FAMILY",
    });
    if (snap.problemFamilies[ps.problemFamilyId]) {
      addEdge({
        fromId: ps.id,
        toId: ps.problemFamilyId,
        relation: "IN_PROBLEM_FAMILY",
      });
    }
  }

  // Inventory footprint via ACTIVE bindings
  const inventoryByFoundation = new Map<string, number>();
  let inventoryAssetCount = 0;
  if (includeInventory) {
    for (const b of Object.values(snap.bindings)) {
      if (b.lifecycle !== "ACTIVE") continue;
      const ps = snap.parameterSets[b.parameterSetId];
      if (!ps) continue;
      if (familyFilter && !familyFilter.has(ps.algorithmFamilyId)) continue;
      inventoryAssetCount += 1;
      const af = snap.algorithmFamilies[ps.algorithmFamilyId];
      const foundationId = af?.foundationId;
      if (foundationId) {
        inventoryByFoundation.set(
          foundationId,
          (inventoryByFoundation.get(foundationId) ?? 0) + 1,
        );
      }
      addNode({
        id: `asset:${b.assetId}`,
        kind: "inventoryAsset",
        label: b.assetLabel ?? b.assetId,
        meta: {
          parameterSetId: b.parameterSetId,
          matchQuality: b.matchQuality,
        },
      });
      addEdge({
        fromId: `asset:${b.assetId}`,
        toId: ps.id,
        relation: "DEPLOYED_AS",
      });
    }
  }

  // Shared-assumption / shared problem-family clusters
  const byProblemFamily = new Map<string, typeof families>();
  for (const af of families) {
    const list = byProblemFamily.get(af.problemFamilyId) ?? [];
    list.push(af);
    byProblemFamily.set(af.problemFamilyId, list);
  }

  const sharedAssumptionClusters: SharedAssumptionCluster[] = [];
  for (const [pfId, clusterFamilies] of byProblemFamily) {
    const pf = snap.problemFamilies[pfId];
    if (!pf) continue;
    const foundation = snap.foundations[pf.foundationId];
    if (!foundation) continue;
    const assumptionIds = Object.values(snap.assumptions)
      .filter((a) => a.problemFamilyId === pfId)
      .map((a) => a.id);
    const attackModelIds = [
      ...new Set(
        Object.values(snap.assumptions)
          .filter((a) => a.problemFamilyId === pfId && a.attackModelId)
          .map((a) => a.attackModelId!),
      ),
    ];
    const names = clusterFamilies.map((f) => f.name);
    const distinctNames = new Set(names);
    const nameDiversityWithoutMathIndependence =
      distinctNames.size >= 2 && clusterFamilies.length >= 2;

    if (clusterFamilies.length >= 2) {
      // Link families in the graph as a shared cluster
      for (let i = 0; i < clusterFamilies.length; i++) {
        for (let j = i + 1; j < clusterFamilies.length; j++) {
          addEdge({
            fromId: clusterFamilies[i]!.id,
            toId: clusterFamilies[j]!.id,
            relation: "SHARES_ASSUMPTION_CLUSTER",
          });
        }
      }
    }

    sharedAssumptionClusters.push({
      clusterKey: `pf:${pfId}`,
      assumptionIds,
      problemFamilyId: pfId,
      problemFamilyName: pf.name,
      foundationId: foundation.id,
      foundationClassCode: foundation.classCode,
      algorithmFamilyIds: clusterFamilies.map((f) => f.id),
      algorithmFamilyNames: names,
      attackModelIds,
      nameDiversityWithoutMathIndependence,
      explanation: nameDiversityWithoutMathIndependence
        ? `${[...distinctNames].join(" and ")} are differently named algorithm families but share problem family ${pf.name} under foundation ${foundation.name} (${foundation.classCode}) — names do not establish mathematical independence.`
        : `Problem family ${pf.name} binds ${clusterFamilies.length} algorithm family record(s) under ${foundation.classCode}.`,
    });
  }

  const independenceFallacyDetected = sharedAssumptionClusters.some(
    (c) => c.nameDiversityWithoutMathIndependence,
  );

  // Foundation concentration stats
  const familyCount = families.length || 1;
  const foundationConcentrations: FoundationConcentration[] = [];
  const byFoundation = new Map<string, typeof families>();
  for (const af of families) {
    const list = byFoundation.get(af.foundationId) ?? [];
    list.push(af);
    byFoundation.set(af.foundationId, list);
  }
  for (const [fid, flist] of byFoundation) {
    const foundation = snap.foundations[fid];
    if (!foundation) continue;
    const psCount = parameterSets.filter((ps) => {
      const af = snap.algorithmFamilies[ps.algorithmFamilyId];
      return af?.foundationId === fid;
    }).length;
    foundationConcentrations.push({
      foundationId: fid,
      foundationClassCode: foundation.classCode,
      foundationName: foundation.name,
      algorithmFamilyCount: flist.length,
      parameterSetCount: psCount,
      inventoryAssetCount: inventoryByFoundation.get(fid) ?? 0,
      shareOfCatalogFamilies: clamp01(flist.length / familyCount),
      shareOfInventoryAssets:
        inventoryAssetCount > 0
          ? clamp01((inventoryByFoundation.get(fid) ?? 0) / inventoryAssetCount)
          : 0,
    });
  }
  foundationConcentrations.sort(
    (a, b) => b.shareOfCatalogFamilies - a.shareOfCatalogFamilies,
  );

  const maxFoundationShare =
    foundationConcentrations[0]?.shareOfCatalogFamilies ?? 0;
  const { level: concentrationRisk, reasons: concentrationReasons } =
    scoreConcentration({
      foundationCount: foundationIds.size,
      maxFoundationShare,
      independenceFallacy: independenceFallacyDetected,
      familyCount: families.length,
      inventoryCount: inventoryAssetCount,
    });

  const presentClassCodes = [
    ...new Set(
      foundationConcentrations.map((f) => f.foundationClassCode),
    ),
  ] as FoundationClassCode[];
  const absentRecommendedClassCodes = RECOMMENDED_ALT_FOUNDATIONS.filter(
    (c) => !presentClassCodes.includes(c),
  );
  const alternativeFamilies: AlternativeFamilyAssessment = {
    presentClassCodes,
    absentRecommendedClassCodes,
    notes: [
      presentClassCodes.length <= 1
        ? "Catalog/inventory lacks cross-foundation alternatives — concentration risk elevated"
        : "Multiple foundation classes present; still verify shared assumptions within each class",
      "SYM is excluded from recommended PQC public-key diversity alternatives",
      "Criticality mapping requires separate org-context authorization — not performed here",
    ],
  };

  const standardizationMaturity = families.map((f) =>
    maturityForFamily(f.id, f.name, f.constructionKind),
  );

  const distinctNames = new Set(families.map((f) => f.name)).size;
  const algorithmNameDiversityRatio = clamp01(
    families.length > 0 ? distinctNames / Math.max(families.length, 1) : 0,
  );
  // Foundation diversity: unique foundations relative to a soft target of recommended alts
  const mathematicalFoundationDiversityRatio = clamp01(
    foundationIds.size / RECOMMENDED_ALT_FOUNDATIONS.length,
  );
  const nameVsFoundationDivergence =
    algorithmNameDiversityRatio - mathematicalFoundationDiversityRatio;

  const explanations: string[] = [
    `Analyzed ${families.length} algorithm families across ${foundationIds.size} mathematical foundation(s) and ${problemFamilyIds.size} problem family(ies).`,
    `Algorithm-name diversity ratio=${algorithmNameDiversityRatio.toFixed(2)}; mathematical-foundation diversity ratio=${mathematicalFoundationDiversityRatio.toFixed(2)} (against ${RECOMMENDED_ALT_FOUNDATIONS.length} recommended PQC foundation classes).`,
  ];
  if (independenceFallacyDetected) {
    explanations.push(
      "INDEPENDENCE_FALLACY: observing multiple algorithm product names does not imply independent mathematical assumptions.",
    );
  }
  for (const c of sharedAssumptionClusters.filter(
    (x) => x.nameDiversityWithoutMathIndependence,
  )) {
    explanations.push(c.explanation);
  }
  if (inventoryAssetCount > 0) {
    explanations.push(
      `Deployment footprint: ${inventoryAssetCount} ACTIVE inventory binding(s) included in concentration shares.`,
    );
  } else if (includeInventory) {
    explanations.push(
      "No ACTIVE inventory bindings — concentration scored from catalog structure only.",
    );
  }

  const gaps: string[] = [];
  if (families.length === 0) {
    gaps.push("Empty algorithm-family scope");
  }
  if (inventoryAssetCount === 0) {
    gaps.push(
      "Deployment footprint unavailable or empty — inventory integration limited to catalog concentration",
    );
  }
  gaps.push(
    "Org criticality mapping not performed (requires separate org-context authorization)",
  );
  gaps.push(
    "Hybrid combiner security is CRI-04 territory — not evaluated in this slice",
  );

  const warnings: string[] = [
    "Diversity analysis structures taxonomy evidence; it does not validate mathematical hardness.",
    `A1 custody status=${CRI03_A1_CUSTODY_STATUS}; cryptographic custody complete=${String(CRI03_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE)}.`,
    "CRI-00 remains EXTERNAL_HOLD — do not invent owners or ACCEPTED_RISK.",
  ];
  if (independenceFallacyDetected) {
    warnings.push(
      "Do not report algorithm-name count as cryptographic diversity without foundation/assumption analysis.",
    );
  }

  const scope: DiversityAnalysis["scope"] =
    includeInventory && inventoryAssetCount > 0
      ? "catalog+inventory"
      : "catalog";

  const analysis: DiversityAnalysis = {
    id: newSrmId("diversityAnalysis", {
      seed:
        input.seed ??
        `cri03:${familyIds.slice().sort().join(",")}:${inventoryAssetCount}`,
    }),
    engineeringSlice: CRI03_ENGINEERING_SLICE,
    capability: CRI03_CAPABILITY,
    createdAt,
    scope,
    graph: { nodes: [...nodes.values()], edges },
    foundationConcentrations,
    sharedAssumptionClusters,
    metrics: {
      distinctAlgorithmFamilyNames: distinctNames,
      distinctFoundations: foundationIds.size,
      distinctProblemFamilies: problemFamilyIds.size,
      distinctStructureClasses: structureClasses.size,
      algorithmNameDiversityRatio,
      mathematicalFoundationDiversityRatio,
      nameVsFoundationDivergence,
      inventoryAssetCount,
    },
    concentrationRisk,
    concentrationReasons,
    alternativeFamilies,
    standardizationMaturity,
    explanations,
    gaps,
    warnings,
    independenceFallacyDetected,
    a1CustodyStatus: CRI03_A1_CUSTODY_STATUS,
    a1CryptographicCustodyComplete: CRI03_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
    nonClaims: CRI03_NON_CLAIMS,
    lifecycle: "ACTIVE",
  };

  if (input.persist) {
    store.mutate((s) => {
      const bag = (s as { diversityAnalyses?: Record<string, DiversityAnalysis> })
        .diversityAnalyses;
      if (!bag) {
        (s as { diversityAnalyses?: Record<string, DiversityAnalysis> }).diversityAnalyses =
          {};
      }
      const target = (
        s as { diversityAnalyses: Record<string, DiversityAnalysis> }
      ).diversityAnalyses;
      target[analysis.id] = analysis;
      store.appendHistory(s, {
        at: createdAt,
        kind: "DIVERSITY_ANALYZED",
        summary: `CRI-03 diversity analysis concentrationRisk=${analysis.concentrationRisk} independenceFallacy=${String(analysis.independenceFallacyDetected)}`,
        refs: {
          diversityAnalysisId: analysis.id,
          concentrationRisk: analysis.concentrationRisk,
        },
      });
    });
  }

  return analysis;
}

/**
 * Idempotent catalog extension for diversity demos: hash-based SLH-DSA family.
 * Identity metadata only — not a security evaluation.
 */
export function ensureDiversityCatalogExtensions(
  store: CriResearchStore,
): void {
  ensureFoundationTaxonomy(store);
  store.mutate((s) => {
    const pfHash = "srm-pf-hash-sig";
    const afSlh = "srm-af-slh-dsa";
    const saHash = "srm-sa-hash-sig";

    if (!s.problemFamilies[pfHash]) {
      s.problemFamilies[pfHash] = {
        id: pfHash,
        version: 1,
        foundationId: CATALOG_SEEDS.foundationHash,
        name: "Hash-based signatures",
        aliases: ["HASH-SIG", "SPHINCS-class"],
      };
    }
    if (!s.assumptions[saHash]) {
      s.assumptions[saHash] = {
        id: saHash,
        version: 1,
        name: "Hash function / few-time signature assumptions",
        problemFamilyId: pfHash,
        attackModelId: CATALOG_SEEDS.amClassicalConcrete,
        notes: [
          "Identity-only for diversity alternatives; not a cryptanalytic oracle",
        ],
      };
    }
    if (!s.algorithmFamilies[afSlh]) {
      s.algorithmFamilies[afSlh] = {
        id: afSlh,
        version: 1,
        name: "SLH-DSA",
        foundationId: CATALOG_SEEDS.foundationHash,
        problemFamilyId: pfHash,
        constructionKind: "SIG",
      };
    }
  });
}

export const DIVERSITY_CATALOG_EXTENSION_SEEDS = {
  pfHashSig: "srm-pf-hash-sig",
  afSlhDsa: "srm-af-slh-dsa",
  saHashSig: "srm-sa-hash-sig",
} as const;
