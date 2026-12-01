/**
 * CRI-02 attack-complexity analysis.
 * Separates asymptotic / classical / quantum / experimental / practical dimensions.
 * Refuses false classical↔quantum and asymptotic↔concrete comparability.
 * Does not fabricate resource numbers or promote theory to practical exploitability.
 */
import { newSrmId } from "./ids";
import { CriDomainError } from "./errors";
import type { CriResearchStore } from "./store";
import type {
  AttackComplexityAnalysis,
  ComplexityComparability,
  ComplexityResult,
  EpistemicState,
  ResourceEstimate,
} from "./types";

export interface AttackComplexityAnalysisInput {
  claimId: string;
  /** Limit to these attack models; default = all assessments/results for the claim. */
  attackModelIds?: string[];
  /** Optional second estimate that may conflict with stored resources. */
  conflictingResource?: {
    attackModelId: string;
    classicalTime?: string;
    quantumQubits?: string;
    epistemicState?: EpistemicState;
    sourceLabel?: string;
  };
}

function worstEpistemic(
  states: EpistemicState[],
): EpistemicState {
  const rank: Record<string, number> = {
    REFUTED: 0,
    RETRACTED: 1,
    DISPUTED: 2,
    INSUFFICIENT: 3,
    UNKNOWN: 4,
    ASSERTED_UNVERIFIED: 5,
    CONDITIONALLY_ASSERTED: 6,
    NOT_APPLICABLE: 7,
    OUT_OF_SCOPE: 8,
    INDEPENDENTLY_SUPPORTED: 9,
  };
  let best: EpistemicState = "UNKNOWN";
  let bestRank = Infinity;
  for (const s of states) {
    const r = rank[s] ?? 4;
    if (r < bestRank) {
      bestRank = r;
      best = s;
    }
  }
  // Prefer DISPUTED when any conflict present — caller may override
  return best;
}

/**
 * Produce a richer attack-complexity analysis dossier for a research claim.
 */
export function analyzeAttackComplexity(
  store: CriResearchStore,
  input: AttackComplexityAnalysisInput,
): AttackComplexityAnalysis {
  const snap = store.get();
  const claim = snap.claims[input.claimId];
  if (!claim) {
    throw new CriDomainError("NOT_FOUND", `claim ${input.claimId}`);
  }

  const conflicts: string[] = [];
  const refusedComparisons: string[] = [];
  const comparability: ComplexityComparability[] = [];
  const favorableAssumptions: string[] = [];
  const complexityResultIds: string[] = [];
  const resourceEstimateIds: string[] = [];
  const epistemicStates: EpistemicState[] = [];
  const attackModelIds = new Set<string>();

  const complexities = Object.values(snap.complexityResults).filter(
    (c) =>
      c.claimId === input.claimId &&
      (!input.attackModelIds ||
        input.attackModelIds.includes(c.attackModelId)),
  );
  const resources = Object.values(snap.resourceEstimates).filter(
    (r) =>
      r.claimId === input.claimId &&
      (!input.attackModelIds ||
        input.attackModelIds.includes(r.attackModelId)),
  );
  const assessments = Object.values(snap.attackAssessments).filter(
    (a) =>
      a.claimId === input.claimId &&
      (!input.attackModelIds ||
        input.attackModelIds.includes(a.attackModelId)),
  );

  let asymptoticSummary: string | undefined;
  let classicalSummary: string | undefined;
  let quantumSummary: string | undefined;
  let hasAsymptotic = false;
  let hasConcreteClassical = false;
  let hasConcreteQuantum = false;

  for (const cx of complexities) {
    complexityResultIds.push(cx.id);
    attackModelIds.add(cx.attackModelId);
    epistemicStates.push(cx.epistemicState);
    if (cx.asymptotic || cx.asymptoticClass) {
      hasAsymptotic = true;
      asymptoticSummary = [
        asymptoticSummary,
        `${cx.asymptoticClass ?? "stated"} @ ${cx.attackModelId} [${cx.epistemicState}]`,
      ]
        .filter(Boolean)
        .join("; ");
    }
  }

  for (const re of resources) {
    resourceEstimateIds.push(re.id);
    attackModelIds.add(re.attackModelId);
    epistemicStates.push(re.epistemicState);
    if (re.classical) {
      hasConcreteClassical = true;
      classicalSummary = [
        classicalSummary,
        `time=${re.classical.time ?? "?"} mem=${re.classical.memory ?? "?"} uncertainty=${re.classical.uncertaintyClass} @ ${re.attackModelId}`,
      ]
        .filter(Boolean)
        .join("; ");
    }
    if (re.quantum) {
      hasConcreteQuantum = true;
      const fav = re.quantum.favorableAssumptions ?? [];
      for (const f of fav) {
        if (!favorableAssumptions.includes(f)) favorableAssumptions.push(f);
      }
      quantumSummary = [
        quantumSummary,
        `qubits=${re.quantum.qubits ?? "?"} gates=${re.quantum.gates ?? "?"} depth=${re.quantum.depth ?? "?"} uncertainty=${re.quantum.uncertaintyClass} @ ${re.attackModelId}`,
      ]
        .filter(Boolean)
        .join("; ");
      if (fav.length) {
        refusedComparisons.push(
          "Quantum estimate with favorable assumptions is not established fact and cannot be compared as practical cost",
        );
      }
    }
  }

  for (const a of assessments) {
    attackModelIds.add(a.attackModelId);
    if (a.asymptoticComplexity) {
      hasAsymptotic = true;
      epistemicStates.push(a.asymptoticComplexity.epistemicState);
      asymptoticSummary =
        asymptoticSummary ??
        `${a.asymptoticComplexity.value} [${a.asymptoticComplexity.epistemicState}]`;
    }
    if (a.classicalResources) {
      hasConcreteClassical = true;
      epistemicStates.push(a.classicalResources.epistemicState);
    }
    if (a.quantumResources) {
      hasConcreteQuantum = true;
      epistemicStates.push(a.quantumResources.epistemicState);
      for (const f of a.quantumResources.favorableAssumptions ?? []) {
        if (!favorableAssumptions.includes(f)) favorableAssumptions.push(f);
      }
    }
    for (const r of a.refusedPromotions) {
      if (!refusedComparisons.includes(r)) refusedComparisons.push(r);
    }
  }

  // Claim dimensions as fallback signal
  for (const d of claim.dimensions) {
    if (d.code === "DIM_ASYMPTOTIC" && d.value) {
      hasAsymptotic = true;
      epistemicStates.push(d.epistemicState);
      asymptoticSummary =
        asymptoticSummary ?? `${d.value} [${d.epistemicState}]`;
    }
    if (d.code === "DIM_CLASSICAL_RESOURCES") {
      hasConcreteClassical = true;
      epistemicStates.push(d.epistemicState);
      classicalSummary = classicalSummary ?? `${d.value ?? "stated"}`;
    }
    if (d.code === "DIM_QUANTUM_RESOURCES") {
      hasConcreteQuantum = true;
      epistemicStates.push(d.epistemicState);
      quantumSummary = quantumSummary ?? `${d.value ?? "stated"}`;
      for (const a of d.assumptions ?? []) {
        if (!favorableAssumptions.includes(a)) favorableAssumptions.push(a);
      }
    }
  }

  // Comparability guards
  if (hasAsymptotic && (hasConcreteClassical || hasConcreteQuantum)) {
    comparability.push("INCOMPARABLE_ASYMPTOTIC_VS_CONCRETE");
    refusedComparisons.push(
      "Asymptotic complexity class is not interchangeable with concrete resource estimates",
    );
  }
  if (hasConcreteClassical && hasConcreteQuantum) {
    comparability.push("INCOMPARABLE_CLASSICAL_VS_QUANTUM");
    refusedComparisons.push(
      "Classical and quantum resource estimates are not directly comparable without an explicit joint attack model",
    );
  }
  if (attackModelIds.size === 1 && (hasAsymptotic || hasConcreteClassical || hasConcreteQuantum)) {
    comparability.push("SAME_ATTACK_MODEL");
  }
  if (
    !hasAsymptotic &&
    !hasConcreteClassical &&
    !hasConcreteQuantum
  ) {
    comparability.push("INSUFFICIENT_DATA");
    conflicts.push(
      "No asymptotic or concrete complexity evidence recorded for claim",
    );
  }

  // Conflicting estimates (ADV-SRM-06)
  if (input.conflictingResource) {
    const amId = input.conflictingResource.attackModelId;
    attackModelIds.add(amId);
    const label =
      input.conflictingResource.sourceLabel ?? "external conflicting estimate";
    const peers = resources.filter((r) => r.attackModelId === amId);
    for (const peer of peers) {
      if (
        input.conflictingResource.classicalTime &&
        peer.classical?.time &&
        input.conflictingResource.classicalTime !== peer.classical.time
      ) {
        conflicts.push(
          `Conflicting classical time for ${amId}: stored=${peer.classical.time} vs ${label}=${input.conflictingResource.classicalTime}`,
        );
      }
      if (
        input.conflictingResource.quantumQubits &&
        peer.quantum?.qubits &&
        input.conflictingResource.quantumQubits !== peer.quantum.qubits
      ) {
        conflicts.push(
          `Conflicting quantum qubits for ${amId}: stored=${peer.quantum.qubits} vs ${label}=${input.conflictingResource.quantumQubits}`,
        );
      }
    }
    if (peers.length === 0) {
      conflicts.push(
        `Conflicting estimate from ${label} recorded without matching stored resource for ${amId}`,
      );
    }
    if (conflicts.some((c) => /Conflicting/i.test(c))) {
      comparability.push("CONFLICTING_ESTIMATES");
    }

    // Persist a DISPUTED complexity result marker (does not auto-pick a winner)
    const disputed: ComplexityResult = {
      id: newSrmId("complexity", {
        seed: `${input.claimId}:conflict:${amId}:${label}`,
      }),
      claimId: input.claimId,
      attackModelId: amId,
      asymptotic: false,
      concrete: true,
      classicalCostClass: input.conflictingResource.classicalTime,
      quantumCostClass: input.conflictingResource.quantumQubits,
      epistemicState: "DISPUTED",
      notes: [
        `Conflict retained from ${label}`,
        "No automatic winner between conflicting estimates",
      ],
    };
    store.mutate((s) => {
      s.complexityResults[disputed.id] = disputed;
      const c = s.claims[input.claimId];
      const dim = c.dimensions.find(
        (d) =>
          d.code ===
          (input.conflictingResource!.quantumQubits
            ? "DIM_QUANTUM_RESOURCES"
            : "DIM_CLASSICAL_RESOURCES"),
      );
      if (dim && dim.epistemicState !== "DISPUTED") {
        dim.epistemicState = "DISPUTED";
        dim.limitations = [
          ...(dim.limitations ?? []),
          `Marked DISPUTED due to conflicting estimate (${label})`,
        ];
      }
    });
    complexityResultIds.push(disputed.id);
    epistemicStates.push("DISPUTED");
  }

  // Multiple concrete classical estimates that disagree
  const classicalTimes = resources
    .map((r) => r.classical?.time)
    .filter((t): t is string => Boolean(t));
  if (new Set(classicalTimes).size > 1) {
    conflicts.push(
      `Multiple disagreeing classical time estimates: ${[...new Set(classicalTimes)].join(" | ")}`,
    );
    if (!comparability.includes("CONFLICTING_ESTIMATES")) {
      comparability.push("CONFLICTING_ESTIMATES");
    }
  }
  const qubitVals = resources
    .map((r) => r.quantum?.qubits)
    .filter((t): t is string => Boolean(t));
  if (new Set(qubitVals).size > 1) {
    conflicts.push(
      `Multiple disagreeing quantum qubit estimates: ${[...new Set(qubitVals)].join(" | ")}`,
    );
    if (!comparability.includes("CONFLICTING_ESTIMATES")) {
      comparability.push("CONFLICTING_ESTIMATES");
    }
  }

  let overall = worstEpistemic(
    epistemicStates.length ? epistemicStates : ["INSUFFICIENT"],
  );
  if (conflicts.some((c) => /Conflicting|disagreeing/i.test(c))) {
    overall = "DISPUTED";
  } else if (
    favorableAssumptions.length &&
    overall === "INDEPENDENTLY_SUPPORTED"
  ) {
    overall = "ASSERTED_UNVERIFIED";
    refusedComparisons.push(
      "Favorable quantum assumptions prevent INDEPENDENTLY_SUPPORTED complexity verdict",
    );
  }

  const summaryParts = [
    asymptoticSummary
      ? `asymptotic: ${asymptoticSummary}`
      : "asymptotic: none recorded",
    classicalSummary
      ? `classical: ${classicalSummary}`
      : "classical: none recorded",
    quantumSummary ? `quantum: ${quantumSummary}` : "quantum: none recorded",
    favorableAssumptions.length
      ? `favorableAssumptions=${favorableAssumptions.length}`
      : "favorableAssumptions=0",
    conflicts.length ? `conflicts=${conflicts.length}` : "conflicts=0",
  ];

  const analysis: AttackComplexityAnalysis = {
    id: newSrmId("complexityAnalysis", {
      seed: `${input.claimId}:${[...attackModelIds].sort().join(",")}:${conflicts.length}`,
    }),
    claimId: input.claimId,
    attackModelIds: [...attackModelIds],
    asymptoticSummary,
    classicalSummary,
    quantumSummary,
    favorableAssumptions,
    conflicts,
    refusedComparisons,
    comparability: [...new Set(comparability)],
    overallEpistemicState: overall,
    summary: summaryParts.join("; "),
    complexityResultIds,
    resourceEstimateIds,
    createdAt: new Date().toISOString(),
  };

  store.mutate((s) => {
    s.complexityAnalyses[analysis.id] = analysis;
    store.appendHistory(s, {
      at: analysis.createdAt,
      kind: "COMPLEXITY_ANALYZED",
      summary: `Attack-complexity analysis for ${input.claimId}`,
      refs: {
        complexityAnalysisId: analysis.id,
        claimId: input.claimId,
      },
    });
  });

  return analysis;
}

/**
 * Record an enriched ComplexityResult without promoting to practicality.
 */
export function recordComplexityResult(
  store: CriResearchStore,
  input: {
    claimId: string;
    attackModelId: string;
    asymptoticClass?: string;
    classicalCostClass?: string;
    quantumCostClass?: string;
    reductionKind?: string;
    concrete: boolean;
    asymptotic: boolean;
    epistemicState: EpistemicState;
    notes?: string[];
    seed?: string;
  },
): ComplexityResult {
  const claim = store.get().claims[input.claimId];
  if (!claim) throw new CriDomainError("NOT_FOUND", `claim ${input.claimId}`);
  const am = store.get().attackModels[input.attackModelId];
  if (!am) {
    throw new CriDomainError("NOT_FOUND", `attack model ${input.attackModelId}`);
  }
  if (input.asymptotic && input.concrete) {
    throw new CriDomainError(
      "INVALID_ARGUMENT",
      "ComplexityResult cannot be both asymptotic and concrete — record separately",
    );
  }
  const result: ComplexityResult = {
    id: newSrmId("complexity", {
      seed:
        input.seed ??
        `${input.claimId}:${input.attackModelId}:${input.asymptoticClass ?? input.classicalCostClass ?? input.quantumCostClass}`,
    }),
    claimId: input.claimId,
    attackModelId: input.attackModelId,
    asymptoticClass: input.asymptoticClass,
    classicalCostClass: input.classicalCostClass,
    quantumCostClass: input.quantumCostClass,
    reductionKind: input.reductionKind,
    concrete: input.concrete,
    asymptotic: input.asymptotic,
    epistemicState: input.epistemicState,
    notes: [
      ...(input.notes ?? []),
      ...(input.asymptotic
        ? ["Asymptotic result not promoted to practical exploitability"]
        : []),
    ],
  };
  store.mutate((s) => {
    s.complexityResults[result.id] = result;
  });
  return result;
}

export type { ResourceEstimate };
