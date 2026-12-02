/**
 * CRI-04 Hybrid Security Assurance (`HYBRID-ASSURANCE`).
 *
 * Structures classical+PQ hybrid composition risk under the existing CRI shared
 * research model. Normative rules:
 * - **Hybrid labeling ≠ hybrid security assurance** (composition / combiner risk).
 * - **Different algorithm names ≠ mathematical independence** (CRI-03 preserved).
 *
 * Does not authorize CRI-05, claim A1 custody complete, invent org risk
 * acceptance, or claim hybrid assurance / third-party certification complete.
 * Analysis is taxonomy/evidence structuring — not a cryptographic proof.
 */
import { newSrmId } from "./ids";
import {
  CRI04_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
  CRI04_A1_CUSTODY_STATUS,
  CRI04_CAPABILITY,
  CRI04_ENGINEERING_SLICE,
  CRI04_NON_CLAIMS,
} from "./cri-04-authorization";
import { CATALOG_SEEDS, ensureFoundationTaxonomy } from "./catalog";
import type { CriResearchStore } from "./store";
import type { FoundationClassCode, RecordLifecycle } from "./types";

export type CombinerKind =
  | "CONCAT_ONLY"
  | "HKDF_DOMAIN_SEPARATED"
  | "XOR_OR_OTHER_AD_HOC"
  | "PROTOCOL_NATIVE"
  | "UNKNOWN";

export type DowngradeResistance =
  | "RESISTANT_DECLARED"
  | "NEGOTIABLE_CLASSICAL_FALLBACK"
  | "UNKNOWN"
  | "NOT_APPLICABLE";

export type BindingStatus =
  | "TRANSCRIPT_BOUND"
  | "DOMAIN_SEPARATED_ONLY"
  | "UNBOUND"
  | "UNKNOWN";

export type HybridFailureMode =
  | "ABORT_BOTH"
  | "FALLBACK_CLASSICAL"
  | "FALLBACK_PQ"
  | "UNKNOWN";

/** Distinct assurance levels — do not collapse; this slice only structures UNIT/PROTOCOL. */
export type HybridAssuranceLevel =
  | "UNIT"
  | "PROTOCOL"
  | "PROVIDER_INTEROP"
  | "INDEPENDENT_IMPL_INTEROP"
  | "PRODUCTION_VALIDATION"
  | "THIRD_PARTY_CERTIFICATION";

export type CompositionRiskLevel =
  | "LOW"
  | "MODERATE"
  | "HIGH"
  | "CRITICAL"
  | "INSUFFICIENT_DATA";

export type HybridComponentRole = "CLASSICAL" | "POST_QUANTUM" | "OTHER";

export interface HybridComponent {
  role: HybridComponentRole;
  label: string;
  algorithmFamilyId?: string;
  foundationClassCode?: FoundationClassCode;
  /** Classical ECDH/RSA-class components are quantum-vulnerable by default. */
  quantumVulnerable?: boolean;
}

export interface HybridConstructionInput {
  id: string;
  name: string;
  components: HybridComponent[];
  combiner: CombinerKind;
  downgradeResistance: DowngradeResistance;
  transcriptBinding: BindingStatus;
  authenticationBinding: BindingStatus;
  failureMode: HybridFailureMode;
  keyLifecycleNotes?: string[];
  providerCompatibilityNotes?: string[];
  /** Caller-asserted level — never elevated by this analyzer beyond structuring. */
  claimedAssuranceLevel?: HybridAssuranceLevel;
}

export interface ComponentAssumptionRecord {
  constructionId: string;
  componentLabel: string;
  role: HybridComponentRole;
  foundationClassCode?: FoundationClassCode;
  quantumVulnerable: boolean;
  notes: string[];
}

export interface CombinerPropertyRecord {
  constructionId: string;
  combiner: CombinerKind;
  domainSeparated: boolean;
  transcriptBound: boolean;
  riskNotes: string[];
}

export interface HybridConstructionAssessment {
  constructionId: string;
  name: string;
  componentCount: number;
  classicalCount: number;
  postQuantumCount: number;
  distinctFoundationClasses: FoundationClassCode[];
  crossFoundationClassicalPq: boolean;
  independenceFallacyAmongPq: boolean;
  combiner: CombinerKind;
  downgradeResistance: DowngradeResistance;
  transcriptBinding: BindingStatus;
  authenticationBinding: BindingStatus;
  failureMode: HybridFailureMode;
  compositionRisk: CompositionRiskLevel;
  compositionReasons: string[];
  hybridFallacySignals: string[];
  reachedAssuranceLevels: HybridAssuranceLevel[];
  claimedAssuranceLevel?: HybridAssuranceLevel;
  claimExceedsReached: boolean;
  keyLifecycleNotes: string[];
  providerCompatibilityNotes: string[];
}

export interface HybridAssuranceMetrics {
  constructionCount: number;
  hybridFallacyCount: number;
  concatOnlyCount: number;
  classicalFallbackCount: number;
  crossFoundationCount: number;
  independenceFallacyCount: number;
  maxCompositionRisk: CompositionRiskLevel;
}

export interface HybridAssuranceAnalysis {
  id: string;
  engineeringSlice: typeof CRI04_ENGINEERING_SLICE;
  capability: typeof CRI04_CAPABILITY;
  createdAt: string;
  constructions: HybridConstructionAssessment[];
  componentAssumptions: ComponentAssumptionRecord[];
  combinerProperties: CombinerPropertyRecord[];
  metrics: HybridAssuranceMetrics;
  explanations: string[];
  gaps: string[];
  warnings: string[];
  hybridFallacyDetected: boolean;
  independenceFallacyPreservedFromCri03: boolean;
  reachedAssuranceCeiling: HybridAssuranceLevel;
  a1CustodyStatus: typeof CRI04_A1_CUSTODY_STATUS;
  a1CryptographicCustodyComplete: typeof CRI04_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE;
  nonClaims: typeof CRI04_NON_CLAIMS;
  lifecycle: RecordLifecycle;
}

export interface HybridAssuranceAnalysisInput {
  constructions?: HybridConstructionInput[];
  seed?: string;
  persist?: boolean;
  /** When true (default), resolve foundationClassCode from store catalog when family id given. */
  resolveFromStore?: boolean;
}

const RISK_RANK: Record<CompositionRiskLevel, number> = {
  INSUFFICIENT_DATA: 0,
  LOW: 1,
  MODERATE: 2,
  HIGH: 3,
  CRITICAL: 4,
};

const ASSURANCE_ORDER: HybridAssuranceLevel[] = [
  "UNIT",
  "PROTOCOL",
  "PROVIDER_INTEROP",
  "INDEPENDENT_IMPL_INTEROP",
  "PRODUCTION_VALIDATION",
  "THIRD_PARTY_CERTIFICATION",
];

/** Demo constructions — identity/structuring only; not a security evaluation. */
export const HYBRID_DEMO_CONSTRUCTIONS: HybridConstructionInput[] = [
  {
    id: "hybrid-x25519-mlkem-hkdf",
    name: "X25519 + ML-KEM (HKDF domain-separated)",
    components: [
      {
        role: "CLASSICAL",
        label: "X25519",
        foundationClassCode: "EC_DL",
        quantumVulnerable: true,
      },
      {
        role: "POST_QUANTUM",
        label: "ML-KEM",
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        foundationClassCode: "LATTICE",
        quantumVulnerable: false,
      },
    ],
    combiner: "HKDF_DOMAIN_SEPARATED",
    downgradeResistance: "RESISTANT_DECLARED",
    transcriptBinding: "TRANSCRIPT_BOUND",
    authenticationBinding: "DOMAIN_SEPARATED_ONLY",
    failureMode: "ABORT_BOTH",
    keyLifecycleNotes: [
      "Ephemeral classical ECDH + ML-KEM encaps; dual key material lifecycle",
    ],
    providerCompatibilityNotes: [
      "Matches spirit of repo hybrid-kem-ecdh combiner; provider interop not proven here",
    ],
    claimedAssuranceLevel: "PROTOCOL",
  },
  {
    id: "hybrid-concat-rsa-mlkem",
    name: "RSA-OAEP || ML-KEM (naive concatenation)",
    components: [
      {
        role: "CLASSICAL",
        label: "RSA-OAEP",
        foundationClassCode: "IF",
        quantumVulnerable: true,
      },
      {
        role: "POST_QUANTUM",
        label: "ML-KEM",
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        foundationClassCode: "LATTICE",
        quantumVulnerable: false,
      },
    ],
    combiner: "CONCAT_ONLY",
    downgradeResistance: "NEGOTIABLE_CLASSICAL_FALLBACK",
    transcriptBinding: "UNBOUND",
    authenticationBinding: "UNBOUND",
    failureMode: "FALLBACK_CLASSICAL",
    keyLifecycleNotes: ["Concat IKM without domain separation — composition risk"],
    providerCompatibilityNotes: ["No independent interop evidence in this slice"],
    claimedAssuranceLevel: "PRODUCTION_VALIDATION",
  },
  {
    id: "hybrid-dual-lattice-labeled",
    name: "ML-KEM + ML-DSA labeled “hybrid” (same foundation)",
    components: [
      {
        role: "POST_QUANTUM",
        label: "ML-KEM",
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        foundationClassCode: "LATTICE",
        quantumVulnerable: false,
      },
      {
        role: "POST_QUANTUM",
        label: "ML-DSA",
        algorithmFamilyId: CATALOG_SEEDS.afMlDsa,
        foundationClassCode: "LATTICE",
        quantumVulnerable: false,
      },
    ],
    combiner: "UNKNOWN",
    downgradeResistance: "NOT_APPLICABLE",
    transcriptBinding: "UNKNOWN",
    authenticationBinding: "UNKNOWN",
    failureMode: "UNKNOWN",
    keyLifecycleNotes: [
      "KEM+SIG pairing is not classical+PQ hybrid assurance by itself",
    ],
    providerCompatibilityNotes: [],
    claimedAssuranceLevel: "PROVIDER_INTEROP",
  },
];

function maxRisk(
  a: CompositionRiskLevel,
  b: CompositionRiskLevel,
): CompositionRiskLevel {
  return RISK_RANK[a] >= RISK_RANK[b] ? a : b;
}

function assuranceIndex(level: HybridAssuranceLevel): number {
  return ASSURANCE_ORDER.indexOf(level);
}

function resolveComponent(
  store: CriResearchStore | undefined,
  component: HybridComponent,
  resolveFromStore: boolean,
): HybridComponent {
  if (
    !resolveFromStore ||
    !store ||
    !component.algorithmFamilyId ||
    component.foundationClassCode
  ) {
    return component;
  }
  const snap = store.get();
  const family = snap.algorithmFamilies[component.algorithmFamilyId];
  if (!family) return component;
  const foundation = snap.foundations[family.foundationId];
  return {
    ...component,
    foundationClassCode:
      component.foundationClassCode ?? foundation?.classCode,
  };
}

function scoreConstruction(
  input: HybridConstructionInput,
): HybridConstructionAssessment {
  const classical = input.components.filter((c) => c.role === "CLASSICAL");
  const pq = input.components.filter((c) => c.role === "POST_QUANTUM");
  const foundations = [
    ...new Set(
      input.components
        .map((c) => c.foundationClassCode)
        .filter((c): c is FoundationClassCode => Boolean(c)),
    ),
  ];

  const crossFoundationClassicalPq =
    classical.some((c) => Boolean(c.foundationClassCode)) &&
    pq.some((c) => Boolean(c.foundationClassCode)) &&
    classical.some(
      (c) =>
        c.foundationClassCode &&
        pq.some(
          (p) =>
            p.foundationClassCode &&
            p.foundationClassCode !== c.foundationClassCode,
        ),
    );

  const pqFoundations = [
    ...new Set(
      pq
        .map((c) => c.foundationClassCode)
        .filter((c): c is FoundationClassCode => Boolean(c)),
    ),
  ];
  const independenceFallacyAmongPq =
    pq.length >= 2 && pqFoundations.length === 1;

  const hybridFallacySignals: string[] = [];
  const compositionReasons: string[] = [];
  let compositionRisk: CompositionRiskLevel = "LOW";

  if (input.components.length < 2) {
    compositionRisk = "INSUFFICIENT_DATA";
    compositionReasons.push("Fewer than two components — not a hybrid composition");
  }

  if (input.combiner === "CONCAT_ONLY") {
    compositionRisk = maxRisk(compositionRisk, "CRITICAL");
    compositionReasons.push(
      "CONCAT_ONLY combiner — naive concatenation is not hybrid security assurance",
    );
    hybridFallacySignals.push("concat-combiner-as-hybrid-assurance");
  } else if (input.combiner === "XOR_OR_OTHER_AD_HOC") {
    compositionRisk = maxRisk(compositionRisk, "HIGH");
    compositionReasons.push("Ad-hoc combiner without structured domain separation");
  } else if (input.combiner === "UNKNOWN") {
    compositionRisk = maxRisk(compositionRisk, "HIGH");
    compositionReasons.push("Combiner properties unknown — cannot claim hybrid assurance");
  } else if (input.combiner === "HKDF_DOMAIN_SEPARATED") {
    compositionReasons.push(
      "HKDF_DOMAIN_SEPARATED combiner structures better than CONCAT_ONLY — still not certification",
    );
  } else if (input.combiner === "PROTOCOL_NATIVE") {
    compositionReasons.push(
      "PROTOCOL_NATIVE combiner declared — protocol-level evidence still required separately",
    );
  }

  if (input.downgradeResistance === "NEGOTIABLE_CLASSICAL_FALLBACK") {
    compositionRisk = maxRisk(compositionRisk, "CRITICAL");
    compositionReasons.push(
      "Negotiable classical fallback enables downgrade to quantum-vulnerable path",
    );
    hybridFallacySignals.push("classical-fallback-as-hybrid-safe");
  }

  if (input.failureMode === "FALLBACK_CLASSICAL") {
    compositionRisk = maxRisk(compositionRisk, "HIGH");
    compositionReasons.push(
      "Failure mode falls back to classical-only — composition does not preserve PQ path",
    );
  }

  if (
    input.transcriptBinding === "UNBOUND" ||
    input.authenticationBinding === "UNBOUND"
  ) {
    compositionRisk = maxRisk(compositionRisk, "HIGH");
    compositionReasons.push(
      "Unbound transcript and/or authentication — hybrid context may be stripped",
    );
  }

  if (!crossFoundationClassicalPq && classical.length + pq.length >= 2) {
    if (classical.length === 0 && independenceFallacyAmongPq) {
      compositionRisk = maxRisk(compositionRisk, "CRITICAL");
      compositionReasons.push(
        "CRI-03 independence fallacy: differently named PQ algorithms share one foundation — not hybrid classical+PQ assurance",
      );
      hybridFallacySignals.push(
        "same-foundation-pq-pair-labeled-hybrid",
        "name-diversity-as-mathematical-independence",
      );
    } else if (classical.length === 0) {
      compositionRisk = maxRisk(compositionRisk, "HIGH");
      compositionReasons.push(
        "No classical+PQ cross-foundation pair — hybrid label may overstate composition diversity",
      );
      hybridFallacySignals.push("hybrid-label-without-classical-pq-composition");
    }
  }

  if (
    classical.some((c) => c.quantumVulnerable !== false) &&
    pq.length === 0
  ) {
    compositionRisk = maxRisk(compositionRisk, "CRITICAL");
    compositionReasons.push(
      "Classical-only composition remains quantum-vulnerable — hybrid label is false assurance",
    );
    hybridFallacySignals.push("classical-only-as-hybrid");
  }

  // This slice only reaches UNIT + PROTOCOL structuring honesty.
  const reachedAssuranceLevels: HybridAssuranceLevel[] = ["UNIT", "PROTOCOL"];
  const claimed = input.claimedAssuranceLevel;
  const claimExceedsReached = Boolean(
    claimed && assuranceIndex(claimed) > assuranceIndex("PROTOCOL"),
  );
  if (claimExceedsReached && claimed) {
    hybridFallacySignals.push(
      `claimed-${claimed}-exceeds-reached-PROTOCOL-structuring`,
    );
    compositionReasons.push(
      `Claimed assurance ${claimed} exceeds reached ceiling PROTOCOL for this epic slice`,
    );
    compositionRisk = maxRisk(compositionRisk, "HIGH");
  }

  if (compositionReasons.length === 0) {
    compositionReasons.push(
      "Cross-foundation classical+PQ with structured combiner — residual gaps remain (interop/production/cert)",
    );
  }

  // Even a "better" HKDF hybrid is not LOW if claim honesty gaps exist — cap optimistic floor.
  if (
    compositionRisk === "LOW" &&
    (input.combiner !== "HKDF_DOMAIN_SEPARATED" &&
      input.combiner !== "PROTOCOL_NATIVE")
  ) {
    compositionRisk = "MODERATE";
  }

  return {
    constructionId: input.id,
    name: input.name,
    componentCount: input.components.length,
    classicalCount: classical.length,
    postQuantumCount: pq.length,
    distinctFoundationClasses: foundations,
    crossFoundationClassicalPq,
    independenceFallacyAmongPq,
    combiner: input.combiner,
    downgradeResistance: input.downgradeResistance,
    transcriptBinding: input.transcriptBinding,
    authenticationBinding: input.authenticationBinding,
    failureMode: input.failureMode,
    compositionRisk,
    compositionReasons,
    hybridFallacySignals,
    reachedAssuranceLevels,
    claimedAssuranceLevel: claimed,
    claimExceedsReached,
    keyLifecycleNotes: [...(input.keyLifecycleNotes ?? [])],
    providerCompatibilityNotes: [...(input.providerCompatibilityNotes ?? [])],
  };
}

/**
 * Analyze hybrid classical+PQ constructions for composition / combiner risk.
 * Default input: demo constructions (X25519+ML-KEM HKDF, concat RSA, dual-lattice label).
 */
export function analyzeHybridAssurance(
  store: CriResearchStore,
  input: HybridAssuranceAnalysisInput = {},
): HybridAssuranceAnalysis {
  ensureFoundationTaxonomy(store);
  const resolveFromStore = input.resolveFromStore !== false;
  const createdAt = new Date().toISOString();
  const raw = input.constructions?.length
    ? input.constructions
    : HYBRID_DEMO_CONSTRUCTIONS;

  const constructionsInput = raw.map((c) => ({
    ...c,
    components: c.components.map((comp) =>
      resolveComponent(store, comp, resolveFromStore),
    ),
  }));

  const constructions = constructionsInput.map(scoreConstruction);

  const componentAssumptions: ComponentAssumptionRecord[] = [];
  for (const c of constructionsInput) {
    for (const comp of c.components) {
      const quantumVulnerable =
        comp.quantumVulnerable ?? comp.role === "CLASSICAL";
      const notes: string[] = [];
      if (comp.role === "CLASSICAL" && quantumVulnerable) {
        notes.push(
          "Classical component is quantum-vulnerable (CRQC / HNDL exposure)",
        );
      }
      if (comp.role === "POST_QUANTUM") {
        notes.push(
          "PQ component assumption structured from catalog/identity — not a hardness proof",
        );
      }
      if (!comp.foundationClassCode) {
        notes.push("Foundation class unresolved");
      }
      componentAssumptions.push({
        constructionId: c.id,
        componentLabel: comp.label,
        role: comp.role,
        foundationClassCode: comp.foundationClassCode,
        quantumVulnerable,
        notes,
      });
    }
  }

  const combinerProperties: CombinerPropertyRecord[] = constructionsInput.map(
    (c) => ({
      constructionId: c.id,
      combiner: c.combiner,
      domainSeparated:
        c.combiner === "HKDF_DOMAIN_SEPARATED" ||
        c.transcriptBinding === "DOMAIN_SEPARATED_ONLY" ||
        c.transcriptBinding === "TRANSCRIPT_BOUND",
      transcriptBound: c.transcriptBinding === "TRANSCRIPT_BOUND",
      riskNotes:
        c.combiner === "CONCAT_ONLY"
          ? [
              "CONCAT_ONLY rejects hybrid-assurance inference — composition risk CRITICAL",
            ]
          : c.combiner === "HKDF_DOMAIN_SEPARATED"
            ? [
                "Domain-separated HKDF is necessary but not sufficient for hybrid assurance",
              ]
            : ["Combiner requires explicit evidence before assurance claims"],
    }),
  );

  const hybridFallacyDetected = constructions.some(
    (c) => c.hybridFallacySignals.length > 0,
  );
  const independenceFallacyPreservedFromCri03 = constructions.some(
    (c) => c.independenceFallacyAmongPq,
  );

  let maxCompositionRisk: CompositionRiskLevel = "INSUFFICIENT_DATA";
  for (const c of constructions) {
    maxCompositionRisk = maxRisk(maxCompositionRisk, c.compositionRisk);
  }

  const metrics: HybridAssuranceMetrics = {
    constructionCount: constructions.length,
    hybridFallacyCount: constructions.filter(
      (c) => c.hybridFallacySignals.length > 0,
    ).length,
    concatOnlyCount: constructions.filter((c) => c.combiner === "CONCAT_ONLY")
      .length,
    classicalFallbackCount: constructions.filter(
      (c) =>
        c.downgradeResistance === "NEGOTIABLE_CLASSICAL_FALLBACK" ||
        c.failureMode === "FALLBACK_CLASSICAL",
    ).length,
    crossFoundationCount: constructions.filter(
      (c) => c.crossFoundationClassicalPq,
    ).length,
    independenceFallacyCount: constructions.filter(
      (c) => c.independenceFallacyAmongPq,
    ).length,
    maxCompositionRisk,
  };

  const explanations: string[] = [
    "HYBRID_RULE: hybrid classical+PQ labeling ≠ hybrid security assurance — composition/combiner risk must be evidenced",
    "CRI-03_PRESERVED: different algorithm names ≠ mathematical independence",
    `ASSURANCE_CEILING: this epic slice structures UNIT and PROTOCOL only — not PROVIDER_INTEROP / PRODUCTION / THIRD_PARTY_CERTIFICATION`,
  ];
  for (const c of constructions) {
    explanations.push(
      `${c.constructionId}: compositionRisk=${c.compositionRisk}; combiner=${c.combiner}; crossFoundation=${String(c.crossFoundationClassicalPq)}; fallacySignals=${c.hybridFallacySignals.length}`,
    );
  }

  const gaps: string[] = [
    "Independent implementation interoperability evidence not produced in this slice",
    "Production validation / third-party certification not authorized or claimed",
    "CRI-05 cryptographic agility / replacement planning not started",
    "A1 cryptographic custody remains ADVANCED_NOT_COMPLETE",
    "CRI-00 EXTERNAL_HOLD — owners OWNER_UNKNOWN; ACCEPTED_RISK=0",
  ];

  const warnings: string[] = [
    "Do not treat a hybrid product name as composition safety",
    "Do not treat CONCAT_ONLY or classical fallback as hybrid assurance",
    "Do not elevate UNIT/PROTOCOL structuring to third-party certification",
  ];
  if (hybridFallacyDetected) {
    warnings.push(
      "HYBRID_FALLACY: one or more constructions exhibit hybrid-label / combiner / claim overreach signals",
    );
  }
  if (independenceFallacyPreservedFromCri03) {
    warnings.push(
      "INDEPENDENCE_FALLACY: PQ component set collapses to a single mathematical foundation (CRI-03 model)",
    );
  }

  const analysis: HybridAssuranceAnalysis = {
    id: newSrmId("hybridAssuranceAnalysis", {
      seed:
        input.seed ??
        `cri04:${constructions
          .map((c) => c.constructionId)
          .sort()
          .join(",")}`,
    }),
    engineeringSlice: CRI04_ENGINEERING_SLICE,
    capability: CRI04_CAPABILITY,
    createdAt,
    constructions,
    componentAssumptions,
    combinerProperties,
    metrics,
    explanations,
    gaps,
    warnings,
    hybridFallacyDetected,
    independenceFallacyPreservedFromCri03,
    reachedAssuranceCeiling: "PROTOCOL",
    a1CustodyStatus: CRI04_A1_CUSTODY_STATUS,
    a1CryptographicCustodyComplete: CRI04_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
    nonClaims: CRI04_NON_CLAIMS,
    lifecycle: "ACTIVE",
  };

  if (input.persist) {
    store.mutate((s) => {
      const bag = (
        s as { hybridAssuranceAnalyses?: Record<string, HybridAssuranceAnalysis> }
      ).hybridAssuranceAnalyses;
      if (!bag) {
        (
          s as {
            hybridAssuranceAnalyses?: Record<string, HybridAssuranceAnalysis>;
          }
        ).hybridAssuranceAnalyses = {};
      }
      const target = (
        s as { hybridAssuranceAnalyses: Record<string, HybridAssuranceAnalysis> }
      ).hybridAssuranceAnalyses;
      target[analysis.id] = analysis;
      store.appendHistory(s, {
        at: createdAt,
        kind: "HYBRID_ASSURANCE_ANALYZED",
        summary: `CRI-04 hybrid assurance maxRisk=${analysis.metrics.maxCompositionRisk} hybridFallacy=${String(analysis.hybridFallacyDetected)}`,
        refs: {
          hybridAssuranceAnalysisId: analysis.id,
          maxCompositionRisk: analysis.metrics.maxCompositionRisk,
        },
      });
    });
  }

  return analysis;
}
