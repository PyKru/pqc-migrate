/**
 * CRI-05 Cryptographic Agility (`CRYPTO-AGILITY`).
 *
 * Structures algorithm/swap readiness and migration-path friction under the
 * existing CRI shared research model. Normative rules:
 * - **“Agile” / registry labeling ≠ cryptographic agility complete**.
 * - **Alternatives listed ≠ swap-ready** — friction must be evidenced.
 * - **Different algorithm names ≠ mathematical independence** (CRI-03).
 * - **Hybrid classical+PQ labeling ≠ hybrid security assurance** (CRI-04).
 *
 * Does not execute migrations, auto-select algorithms, claim A1 custody
 * complete, invent org risk acceptance, or claim agility complete.
 * Analysis is taxonomy/evidence structuring — not an ops cutover.
 */
import { newSrmId } from "./ids";
import {
  CRI05_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
  CRI05_A1_CUSTODY_STATUS,
  CRI05_CAPABILITY,
  CRI05_ENGINEERING_SLICE,
  CRI05_NON_CLAIMS,
} from "./cri-05-authorization";
import { CATALOG_SEEDS, ensureFoundationTaxonomy } from "./catalog";
import type { CriResearchStore } from "./store";
import type { FoundationClassCode, RecordLifecycle } from "./types";

export type SwapReadiness =
  | "SWAPPABLE_WITH_FRICTION"
  | "HIGH_FRICTION"
  | "BLOCKED"
  | "UNKNOWN"
  | "INSUFFICIENT_DATA";

export type PathFrictionLevel =
  | "LOW"
  | "MODERATE"
  | "HIGH"
  | "CRITICAL"
  | "INSUFFICIENT_DATA";

export type ProviderLockIn =
  | "PROVIDER_NEUTRAL"
  | "PROVIDER_COUPLED"
  | "HARD_CODED"
  | "UNKNOWN";

export type ProtocolNegotiability =
  | "NEGOTIABLE"
  | "STATIC_SUITE"
  | "HARD_WIRED"
  | "UNKNOWN";

export type RollbackCapability =
  | "DOCUMENTED_ROLLBACK"
  | "PARTIAL_ROLLBACK"
  | "NO_ROLLBACK"
  | "UNKNOWN";

export type HybridBridgeOption =
  | "NONE"
  | "STRUCTURED_HYBRID_BRIDGE"
  | "NAIVE_CONCAT_BRIDGE"
  | "LABEL_ONLY_HYBRID"
  | "UNKNOWN";

export interface AgilityAlternative {
  label: string;
  algorithmFamilyId?: string;
  foundationClassCode?: FoundationClassCode;
  standardizationHint?: "NIST_PQC" | "CLASSICAL" | "EXPERIMENTAL" | "UNKNOWN";
  notes?: string[];
}

export interface CryptoDependencyInput {
  id: string;
  name: string;
  /** Current algorithm / construction in use. */
  currentAlgorithm: string;
  currentParameterSet?: string;
  currentFoundationClassCode?: FoundationClassCode;
  quantumVulnerable?: boolean;
  providerLockIn: ProviderLockIn;
  protocolNegotiability: ProtocolNegotiability;
  rollbackCapability: RollbackCapability;
  hybridBridge: HybridBridgeOption;
  alternatives: AgilityAlternative[];
  performanceCapacityNotes?: string[];
  protocolCompatibilityNotes?: string[];
  migrationConstraintNotes?: string[];
  /** Caller-asserted “we are agile” — never treated as complete by this analyzer. */
  claimedAgileComplete?: boolean;
}

export interface DependencyAssessment {
  dependencyId: string;
  name: string;
  currentAlgorithm: string;
  currentParameterSet?: string;
  currentFoundationClassCode?: FoundationClassCode;
  quantumVulnerable: boolean;
  alternativeCount: number;
  alternativeFoundationClasses: FoundationClassCode[];
  alternativesShareSingleFoundation: boolean;
  independenceFallacyAmongAlternatives: boolean;
  providerLockIn: ProviderLockIn;
  protocolNegotiability: ProtocolNegotiability;
  rollbackCapability: RollbackCapability;
  hybridBridge: HybridBridgeOption;
  swapReadiness: SwapReadiness;
  pathFriction: PathFrictionLevel;
  frictionReasons: string[];
  agilityFallacySignals: string[];
  hybridAssuranceFallacyPreservedFromCri04: boolean;
  claimedAgileComplete: boolean;
  claimExceedsEvidence: boolean;
  performanceCapacityNotes: string[];
  protocolCompatibilityNotes: string[];
  migrationConstraintNotes: string[];
}

export interface UsageMappingRecord {
  dependencyId: string;
  algorithm: string;
  parameterSet?: string;
  foundationClassCode?: FoundationClassCode;
  quantumVulnerable: boolean;
}

export interface AgilityMetrics {
  dependencyCount: number;
  agilityFallacyCount: number;
  blockedCount: number;
  highFrictionCount: number;
  swappableWithFrictionCount: number;
  independenceFallacyCount: number;
  hybridBridgeFallacyCount: number;
  claimedAgileOverclaimCount: number;
  maxPathFriction: PathFrictionLevel;
}

export interface AgilityAnalysis {
  id: string;
  engineeringSlice: typeof CRI05_ENGINEERING_SLICE;
  capability: typeof CRI05_CAPABILITY;
  createdAt: string;
  dependencies: DependencyAssessment[];
  usageMappings: UsageMappingRecord[];
  metrics: AgilityMetrics;
  explanations: string[];
  gaps: string[];
  warnings: string[];
  agilityFallacyDetected: boolean;
  independenceFallacyPreservedFromCri03: boolean;
  hybridLabelingHonestyPreservedFromCri04: boolean;
  a1CustodyStatus: typeof CRI05_A1_CUSTODY_STATUS;
  a1CryptographicCustodyComplete: typeof CRI05_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE;
  nonClaims: typeof CRI05_NON_CLAIMS;
  lifecycle: RecordLifecycle;
}

export interface AgilityAnalysisInput {
  dependencies?: CryptoDependencyInput[];
  seed?: string;
  persist?: boolean;
  resolveFromStore?: boolean;
}

const FRICTION_RANK: Record<PathFrictionLevel, number> = {
  INSUFFICIENT_DATA: 0,
  LOW: 1,
  MODERATE: 2,
  HIGH: 3,
  CRITICAL: 4,
};

/** Demo dependencies — identity/structuring only; not a live estate cutover. */
export const AGILITY_DEMO_DEPENDENCIES: CryptoDependencyInput[] = [
  {
    id: "dep-tls-negotiable-mlkem",
    name: "TLS terminator with negotiable suites + ML-KEM path",
    currentAlgorithm: "X25519",
    currentParameterSet: "x25519",
    currentFoundationClassCode: "EC_DL",
    quantumVulnerable: true,
    providerLockIn: "PROVIDER_NEUTRAL",
    protocolNegotiability: "NEGOTIABLE",
    rollbackCapability: "DOCUMENTED_ROLLBACK",
    hybridBridge: "STRUCTURED_HYBRID_BRIDGE",
    alternatives: [
      {
        label: "ML-KEM-768",
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        foundationClassCode: "LATTICE",
        standardizationHint: "NIST_PQC",
        notes: ["Hybrid bridge available; cutover still operator-authorized"],
      },
    ],
    performanceCapacityNotes: [
      "Larger handshakes expected under ML-KEM; capacity review still required",
    ],
    protocolCompatibilityNotes: [
      "Negotiation present — client/server suite coverage not proven here",
    ],
    migrationConstraintNotes: [
      "Authorize-gated mutate retained; no auto production cert replace",
    ],
    claimedAgileComplete: false,
  },
  {
    id: "dep-hardcoded-rsa-agile-claim",
    name: "Hard-coded RSA-OAEP wrap labeled “crypto-agile”",
    currentAlgorithm: "RSA-OAEP",
    currentParameterSet: "RSA-2048",
    currentFoundationClassCode: "IF",
    quantumVulnerable: true,
    providerLockIn: "HARD_CODED",
    protocolNegotiability: "HARD_WIRED",
    rollbackCapability: "NO_ROLLBACK",
    hybridBridge: "NONE",
    alternatives: [],
    performanceCapacityNotes: [],
    protocolCompatibilityNotes: [
      "Static suite — no negotiation surface for PQ alternatives",
    ],
    migrationConstraintNotes: [
      "Hard-coded algorithm identity blocks swap without code change",
    ],
    claimedAgileComplete: true,
  },
  {
    id: "dep-same-foundation-alts",
    name: "Lattice-only alternatives presented as diversity",
    currentAlgorithm: "ML-KEM",
    currentParameterSet: "ML-KEM-768",
    currentFoundationClassCode: "LATTICE",
    quantumVulnerable: false,
    providerLockIn: "PROVIDER_COUPLED",
    protocolNegotiability: "STATIC_SUITE",
    rollbackCapability: "PARTIAL_ROLLBACK",
    hybridBridge: "LABEL_ONLY_HYBRID",
    alternatives: [
      {
        label: "ML-DSA",
        algorithmFamilyId: CATALOG_SEEDS.afMlDsa,
        foundationClassCode: "LATTICE",
        standardizationHint: "NIST_PQC",
        notes: ["Different name, same foundation — not math independence"],
      },
      {
        label: "Dilithium-class peer",
        foundationClassCode: "LATTICE",
        standardizationHint: "NIST_PQC",
      },
    ],
    performanceCapacityNotes: ["Provider-coupled stack may resist peer swap"],
    protocolCompatibilityNotes: [
      "Static suite; hybrid label only — CRI-04 honesty applies",
    ],
    migrationConstraintNotes: [
      "Alternatives do not expand mathematical foundation diversity",
    ],
    claimedAgileComplete: true,
  },
  {
    id: "dep-naive-concat-bridge",
    name: "RSA||ML-KEM concat bridge sold as agile cutover",
    currentAlgorithm: "RSA-OAEP",
    currentParameterSet: "RSA-2048",
    currentFoundationClassCode: "IF",
    quantumVulnerable: true,
    providerLockIn: "PROVIDER_COUPLED",
    protocolNegotiability: "STATIC_SUITE",
    rollbackCapability: "UNKNOWN",
    hybridBridge: "NAIVE_CONCAT_BRIDGE",
    alternatives: [
      {
        label: "ML-KEM-768",
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        foundationClassCode: "LATTICE",
        standardizationHint: "NIST_PQC",
      },
    ],
    performanceCapacityNotes: [],
    protocolCompatibilityNotes: [
      "Naive CONCAT bridge is not hybrid security assurance (CRI-04)",
    ],
    migrationConstraintNotes: [
      "Bridge may enable staged migration but does not prove composition safety",
    ],
    claimedAgileComplete: false,
  },
];

function maxFriction(
  a: PathFrictionLevel,
  b: PathFrictionLevel,
): PathFrictionLevel {
  return FRICTION_RANK[a] >= FRICTION_RANK[b] ? a : b;
}

function resolveAlternative(
  store: CriResearchStore | undefined,
  alt: AgilityAlternative,
  resolveFromStore: boolean,
): AgilityAlternative {
  if (
    !resolveFromStore ||
    !store ||
    !alt.algorithmFamilyId ||
    alt.foundationClassCode
  ) {
    return alt;
  }
  const snap = store.get();
  const family = snap.algorithmFamilies[alt.algorithmFamilyId];
  if (!family) return alt;
  const foundation = snap.foundations[family.foundationId];
  return {
    ...alt,
    foundationClassCode: alt.foundationClassCode ?? foundation?.classCode,
  };
}

function scoreDependency(input: CryptoDependencyInput): DependencyAssessment {
  const foundations = [
    ...new Set(
      input.alternatives
        .map((a) => a.foundationClassCode)
        .filter((c): c is FoundationClassCode => Boolean(c)),
    ),
  ];
  const alternativesShareSingleFoundation =
    input.alternatives.length >= 2 && foundations.length === 1;
  const independenceFallacyAmongAlternatives =
    alternativesShareSingleFoundation;

  const frictionReasons: string[] = [];
  const agilityFallacySignals: string[] = [];
  let pathFriction: PathFrictionLevel = "LOW";
  let swapReadiness: SwapReadiness = "SWAPPABLE_WITH_FRICTION";

  if (!input.currentAlgorithm) {
    pathFriction = "INSUFFICIENT_DATA";
    swapReadiness = "INSUFFICIENT_DATA";
    frictionReasons.push("Current algorithm unset — cannot score swap readiness");
  }

  if (input.alternatives.length === 0) {
    pathFriction = maxFriction(pathFriction, "CRITICAL");
    swapReadiness = "BLOCKED";
    frictionReasons.push("No alternatives discovered — swap path blocked");
    agilityFallacySignals.push("no-alternatives-as-agile");
  }

  if (input.providerLockIn === "HARD_CODED") {
    pathFriction = maxFriction(pathFriction, "CRITICAL");
    swapReadiness = "BLOCKED";
    frictionReasons.push(
      "HARD_CODED provider/algorithm identity — code change required before swap",
    );
    agilityFallacySignals.push("hard-coded-as-agile");
  } else if (input.providerLockIn === "PROVIDER_COUPLED") {
    pathFriction = maxFriction(pathFriction, "HIGH");
    if (swapReadiness !== "BLOCKED") swapReadiness = "HIGH_FRICTION";
    frictionReasons.push(
      "PROVIDER_COUPLED stack raises migration friction (adapter / vendor path)",
    );
  } else if (input.providerLockIn === "UNKNOWN") {
    pathFriction = maxFriction(pathFriction, "HIGH");
    if (swapReadiness !== "BLOCKED") swapReadiness = "UNKNOWN";
    frictionReasons.push("Provider lock-in unknown");
  }

  if (input.protocolNegotiability === "HARD_WIRED") {
    pathFriction = maxFriction(pathFriction, "CRITICAL");
    swapReadiness = "BLOCKED";
    frictionReasons.push(
      "HARD_WIRED protocol suite — negotiation surface absent",
    );
  } else if (input.protocolNegotiability === "STATIC_SUITE") {
    pathFriction = maxFriction(pathFriction, "HIGH");
    if (swapReadiness === "SWAPPABLE_WITH_FRICTION") {
      swapReadiness = "HIGH_FRICTION";
    }
    frictionReasons.push(
      "STATIC_SUITE protocol — swap requires coordinated suite change",
    );
  } else if (input.protocolNegotiability === "UNKNOWN") {
    pathFriction = maxFriction(pathFriction, "MODERATE");
    frictionReasons.push("Protocol negotiability unknown");
  }

  if (input.rollbackCapability === "NO_ROLLBACK") {
    pathFriction = maxFriction(pathFriction, "CRITICAL");
    if (swapReadiness !== "BLOCKED") swapReadiness = "HIGH_FRICTION";
    frictionReasons.push(
      "NO_ROLLBACK — cutover without recovery path elevates operational risk",
    );
    agilityFallacySignals.push("claimed-agile-without-rollback");
  } else if (input.rollbackCapability === "PARTIAL_ROLLBACK") {
    pathFriction = maxFriction(pathFriction, "HIGH");
    frictionReasons.push("PARTIAL_ROLLBACK — recovery incomplete");
  } else if (input.rollbackCapability === "UNKNOWN") {
    pathFriction = maxFriction(pathFriction, "HIGH");
    frictionReasons.push("Rollback capability unknown");
  }

  let hybridAssuranceFallacyPreservedFromCri04 = false;
  if (input.hybridBridge === "NAIVE_CONCAT_BRIDGE") {
    pathFriction = maxFriction(pathFriction, "HIGH");
    hybridAssuranceFallacyPreservedFromCri04 = true;
    frictionReasons.push(
      "CRI-04 preserved: NAIVE_CONCAT_BRIDGE is not hybrid security assurance",
    );
    agilityFallacySignals.push("hybrid-bridge-as-hybrid-assurance");
  } else if (input.hybridBridge === "LABEL_ONLY_HYBRID") {
    pathFriction = maxFriction(pathFriction, "HIGH");
    hybridAssuranceFallacyPreservedFromCri04 = true;
    frictionReasons.push(
      "CRI-04 preserved: LABEL_ONLY_HYBRID ≠ hybrid security assurance",
    );
    agilityFallacySignals.push(
      "hybrid-label-as-security-assurance",
      "hybrid-bridge-as-hybrid-assurance",
    );
  } else if (input.hybridBridge === "STRUCTURED_HYBRID_BRIDGE") {
    frictionReasons.push(
      "STRUCTURED_HYBRID_BRIDGE may reduce cutover friction — still not hybrid assurance complete",
    );
  }

  if (independenceFallacyAmongAlternatives) {
    pathFriction = maxFriction(pathFriction, "HIGH");
    if (swapReadiness === "SWAPPABLE_WITH_FRICTION") {
      swapReadiness = "HIGH_FRICTION";
    }
    frictionReasons.push(
      "CRI-03 independence fallacy: alternatives share a single mathematical foundation — name diversity ≠ independence",
    );
    agilityFallacySignals.push(
      "same-foundation-alt-as-mathematical-independence",
      "name-diversity-as-mathematical-independence",
    );
  }

  const claimExceedsEvidence = Boolean(input.claimedAgileComplete);
  if (claimExceedsEvidence) {
    pathFriction = maxFriction(pathFriction, "HIGH");
    agilityFallacySignals.push("agile-label-as-agility-complete");
    if (input.alternatives.length === 0 || swapReadiness === "BLOCKED") {
      agilityFallacySignals.push("alternatives-listed-as-swap-ready");
      frictionReasons.push(
        "Claimed agile-complete while swap path is blocked or alternatives absent",
      );
    } else {
      frictionReasons.push(
        "Claimed agile-complete exceeds evidence — alternatives/friction still require operator work",
      );
      agilityFallacySignals.push("alternatives-listed-as-swap-ready");
    }
  }

  if (frictionReasons.length === 0) {
    frictionReasons.push(
      "Negotiable path with documented rollback — residual capacity/interop gaps remain",
    );
    pathFriction = maxFriction(pathFriction, "MODERATE");
  }

  // Even a negotiable path is never “agility complete” in this slice.
  if (
    pathFriction === "LOW" &&
    swapReadiness === "SWAPPABLE_WITH_FRICTION"
  ) {
    pathFriction = "MODERATE";
    frictionReasons.push(
      "Floor raised to MODERATE — epic slice never equates readiness structuring with agility complete",
    );
  }

  return {
    dependencyId: input.id,
    name: input.name,
    currentAlgorithm: input.currentAlgorithm,
    currentParameterSet: input.currentParameterSet,
    currentFoundationClassCode: input.currentFoundationClassCode,
    quantumVulnerable: input.quantumVulnerable ?? false,
    alternativeCount: input.alternatives.length,
    alternativeFoundationClasses: foundations,
    alternativesShareSingleFoundation,
    independenceFallacyAmongAlternatives,
    providerLockIn: input.providerLockIn,
    protocolNegotiability: input.protocolNegotiability,
    rollbackCapability: input.rollbackCapability,
    hybridBridge: input.hybridBridge,
    swapReadiness,
    pathFriction,
    frictionReasons,
    agilityFallacySignals: [...new Set(agilityFallacySignals)],
    hybridAssuranceFallacyPreservedFromCri04,
    claimedAgileComplete: Boolean(input.claimedAgileComplete),
    claimExceedsEvidence,
    performanceCapacityNotes: [...(input.performanceCapacityNotes ?? [])],
    protocolCompatibilityNotes: [...(input.protocolCompatibilityNotes ?? [])],
    migrationConstraintNotes: [...(input.migrationConstraintNotes ?? [])],
  };
}

/**
 * Analyze cryptographic dependencies for algorithm/swap readiness and path friction.
 * Default input: demo dependencies (negotiable TLS, hard-coded RSA “agile”, same-foundation alts, concat bridge).
 */
export function analyzeCryptographicAgility(
  store: CriResearchStore,
  input: AgilityAnalysisInput = {},
): AgilityAnalysis {
  ensureFoundationTaxonomy(store);
  const resolveFromStore = input.resolveFromStore !== false;
  const createdAt = new Date().toISOString();
  const raw = input.dependencies?.length
    ? input.dependencies
    : AGILITY_DEMO_DEPENDENCIES;

  const dependenciesInput = raw.map((d) => ({
    ...d,
    alternatives: d.alternatives.map((alt) =>
      resolveAlternative(store, alt, resolveFromStore),
    ),
  }));

  const dependencies = dependenciesInput.map(scoreDependency);

  const usageMappings: UsageMappingRecord[] = dependenciesInput.map((d) => ({
    dependencyId: d.id,
    algorithm: d.currentAlgorithm,
    parameterSet: d.currentParameterSet,
    foundationClassCode: d.currentFoundationClassCode,
    quantumVulnerable: d.quantumVulnerable ?? false,
  }));

  const agilityFallacyDetected = dependencies.some(
    (d) => d.agilityFallacySignals.length > 0,
  );
  const independenceFallacyPreservedFromCri03 = dependencies.some(
    (d) => d.independenceFallacyAmongAlternatives,
  );
  const hybridLabelingHonestyPreservedFromCri04 = dependencies.some(
    (d) => d.hybridAssuranceFallacyPreservedFromCri04,
  );

  let maxPathFriction: PathFrictionLevel = "INSUFFICIENT_DATA";
  for (const d of dependencies) {
    maxPathFriction = maxFriction(maxPathFriction, d.pathFriction);
  }

  const metrics: AgilityMetrics = {
    dependencyCount: dependencies.length,
    agilityFallacyCount: dependencies.filter(
      (d) => d.agilityFallacySignals.length > 0,
    ).length,
    blockedCount: dependencies.filter((d) => d.swapReadiness === "BLOCKED")
      .length,
    highFrictionCount: dependencies.filter(
      (d) => d.swapReadiness === "HIGH_FRICTION" || d.pathFriction === "HIGH",
    ).length,
    swappableWithFrictionCount: dependencies.filter(
      (d) => d.swapReadiness === "SWAPPABLE_WITH_FRICTION",
    ).length,
    independenceFallacyCount: dependencies.filter(
      (d) => d.independenceFallacyAmongAlternatives,
    ).length,
    hybridBridgeFallacyCount: dependencies.filter(
      (d) => d.hybridAssuranceFallacyPreservedFromCri04,
    ).length,
    claimedAgileOverclaimCount: dependencies.filter(
      (d) => d.claimExceedsEvidence,
    ).length,
    maxPathFriction,
  };

  const explanations: string[] = [
    "AGILITY_RULE: algorithm registry / “agile” labeling ≠ cryptographic agility complete — swap readiness and path friction must be evidenced",
    "CRI-03_PRESERVED: different algorithm names ≠ mathematical independence",
    "CRI-04_PRESERVED: hybrid classical+PQ labeling ≠ hybrid security assurance",
    "NON_EXECUTION: this epic slice structures readiness/friction only — migration execution remains authorize-gated and separately controlled",
  ];
  for (const d of dependencies) {
    explanations.push(
      `${d.dependencyId}: swapReadiness=${d.swapReadiness}; pathFriction=${d.pathFriction}; alts=${d.alternativeCount}; fallacySignals=${d.agilityFallacySignals.length}`,
    );
  }

  const gaps: string[] = [
    "Live estate inventory / continuous reassessment not produced in this slice",
    "Migration execution / auto algorithm selection not authorized or claimed",
    "Independent migration assurance / third-party agility certification not claimed",
    "A1 cryptographic custody remains ADVANCED_NOT_COMPLETE",
    "CRI-00 EXTERNAL_HOLD — owners OWNER_UNKNOWN; ACCEPTED_RISK=0",
    "Performance/capacity notes are structuring only — not load-test evidence",
  ];

  const warnings: string[] = [
    "Do not treat an “agile” product name as swap-complete",
    "Do not treat listed alternatives as operator-ready cutover evidence",
    "Do not treat hybrid bridges as hybrid security assurance (CRI-04)",
    "Do not invent org owners or nonzero ACCEPTED_RISK",
  ];
  if (agilityFallacyDetected) {
    warnings.push(
      "AGILITY_FALLACY: one or more dependencies exhibit agile-label / swap-ready / diversity overreach signals",
    );
  }
  if (independenceFallacyPreservedFromCri03) {
    warnings.push(
      "INDEPENDENCE_FALLACY: alternative set collapses to a single mathematical foundation (CRI-03 model)",
    );
  }
  if (hybridLabelingHonestyPreservedFromCri04) {
    warnings.push(
      "HYBRID_LABEL_HONESTY: naive/label-only hybrid bridge is not hybrid assurance (CRI-04 model)",
    );
  }

  const analysis: AgilityAnalysis = {
    id: newSrmId("agilityAnalysis", {
      seed:
        input.seed ??
        `cri05:${dependencies
          .map((d) => d.dependencyId)
          .sort()
          .join(",")}`,
    }),
    engineeringSlice: CRI05_ENGINEERING_SLICE,
    capability: CRI05_CAPABILITY,
    createdAt,
    dependencies,
    usageMappings,
    metrics,
    explanations,
    gaps,
    warnings,
    agilityFallacyDetected,
    independenceFallacyPreservedFromCri03,
    hybridLabelingHonestyPreservedFromCri04,
    a1CustodyStatus: CRI05_A1_CUSTODY_STATUS,
    a1CryptographicCustodyComplete: CRI05_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
    nonClaims: CRI05_NON_CLAIMS,
    lifecycle: "ACTIVE",
  };

  if (input.persist) {
    store.mutate((s) => {
      const bag = (
        s as { agilityAnalyses?: Record<string, AgilityAnalysis> }
      ).agilityAnalyses;
      if (!bag) {
        (s as { agilityAnalyses?: Record<string, AgilityAnalysis> }).agilityAnalyses =
          {};
      }
      const target = (
        s as { agilityAnalyses: Record<string, AgilityAnalysis> }
      ).agilityAnalyses;
      target[analysis.id] = analysis;
      store.appendHistory(s, {
        at: createdAt,
        kind: "AGILITY_ANALYZED",
        summary: `CRI-05 cryptographic agility maxFriction=${analysis.metrics.maxPathFriction} agilityFallacy=${String(analysis.agilityFallacyDetected)}`,
        refs: {
          agilityAnalysisId: analysis.id,
          maxPathFriction: analysis.metrics.maxPathFriction,
        },
      });
    });
  }

  return analysis;
}
