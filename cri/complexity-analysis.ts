/**
 * CRI-02 attack-complexity analysis.
 * Separates asymptotic / classical / quantum / experimental / practical dimensions.
 * ENG-08: first-class hardware/circuit/parallelization assumptions (L-CX1).
 */
import { newSrmId } from "./ids";
import { CriDomainError } from "./errors";
import type { CriResearchStore } from "./store";
import type {
  AttackComplexityAnalysis,
  AttackResourceAssumptions,
  CircuitModel,
  ComplexityComparability,
  ComplexityResult,
  EpistemicState,
  ExecutionModel,
  ParallelizationModel,
  QubitKind,
  ResourceEstimate,
  ResourceQuantity,
  ResourceUncertainty,
} from "./types";

export interface AttackResourceAssumptionsInput {
  claimId: string;
  attackModelId: string;
  executionModel?: ExecutionModel;
  hardwareArchitecture?: string;
  hardwareAssumptions?: string[];
  circuitModel?: CircuitModel;
  circuitAssumptions?: string[];
  gateAssumptions?: string[];
  qubitKind?: QubitKind;
  logicalQubits?: ResourceQuantity;
  physicalQubits?: ResourceQuantity;
  parallelizationModel?: ParallelizationModel;
  parallelizationDegree?: ResourceQuantity;
  memory?: ResourceQuantity;
  time?: ResourceQuantity;
  operationCount?: ResourceQuantity;
  errorCorrectionAssumptions?: string[];
  overheadAssumptions?: string[];
  uncertaintyClass?: ResourceUncertainty;
  provenanceNotes?: string[];
  epistemicState?: EpistemicState;
  seed?: string;
}

export interface AttackComplexityAnalysisInput {
  claimId: string;
  attackModelIds?: string[];
  conflictingResource?: {
    attackModelId: string;
    classicalTime?: string;
    quantumQubits?: string;
    epistemicState?: EpistemicState;
    sourceLabel?: string;
  };
}

function unknownQty(): ResourceQuantity {
  return { unknown: true };
}

function qtySummary(q?: ResourceQuantity): string {
  if (!q || q.unknown || (q.value == null && q.unit == null)) return "UNKNOWN";
  return `${q.value ?? "?"}${q.unit ? ` ${q.unit}` : ""}`;
}

/** Fingerprint for resource-assumption comparability (no ranking). */
export function resourceAssumptionFingerprint(
  a: AttackResourceAssumptions,
): string {
  return [
    `exec=${a.executionModel}`,
    `hw=${a.hardwareArchitecture ?? "UNKNOWN"}`,
    `circuit=${a.circuitModel}`,
    `qubitKind=${a.qubitKind}`,
    `parallel=${a.parallelizationModel}`,
    `mem=${qtySummary(a.memory)}`,
    `time=${qtySummary(a.time)}`,
    `ops=${qtySummary(a.operationCount)}`,
    `logical=${qtySummary(a.logicalQubits)}`,
    `physical=${qtySummary(a.physicalQubits)}`,
  ].join("|");
}

export function resourceAssumptionsComparable(
  a: AttackResourceAssumptions,
  b: AttackResourceAssumptions,
): { comparable: boolean; reasons: string[] } {
  const reasons: string[] = [];
  if (a.executionModel !== b.executionModel) {
    reasons.push(
      `executionModel differs: ${a.executionModel} vs ${b.executionModel}`,
    );
  }
  if (
    (a.hardwareArchitecture ?? "UNKNOWN") !==
    (b.hardwareArchitecture ?? "UNKNOWN")
  ) {
    reasons.push("hardwareArchitecture differs");
  }
  if (a.circuitModel !== b.circuitModel) {
    reasons.push(`circuitModel differs: ${a.circuitModel} vs ${b.circuitModel}`);
  }
  if (a.qubitKind !== b.qubitKind) {
    reasons.push(
      `qubitKind differs: ${a.qubitKind} vs ${b.qubitKind} (logical≠physical)`,
    );
  }
  if (a.parallelizationModel !== b.parallelizationModel) {
    reasons.push(
      `parallelizationModel differs: ${a.parallelizationModel} vs ${b.parallelizationModel}`,
    );
  }
  // Unit incompatibility when both stated
  for (const [label, qa, qb] of [
    ["memory", a.memory, b.memory],
    ["time", a.time, b.time],
    ["operationCount", a.operationCount, b.operationCount],
  ] as const) {
    if (qa?.unit && qb?.unit && qa.unit !== qb.unit) {
      reasons.push(`${label} units incompatible: ${qa.unit} vs ${qb.unit}`);
    }
  }
  return { comparable: reasons.length === 0, reasons };
}

function worstEpistemic(states: EpistemicState[]): EpistemicState {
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
  return best;
}

function defaultAssumptionsFromAttackModel(
  am: { classical: boolean; quantum: boolean; assumptions: string[] },
): Pick<
  AttackResourceAssumptions,
  | "executionModel"
  | "circuitModel"
  | "qubitKind"
  | "parallelizationModel"
  | "hardwareAssumptions"
> {
  const executionModel: ExecutionModel = am.quantum
    ? am.classical
      ? "HYBRID"
      : "QUANTUM"
    : am.classical
      ? "CLASSICAL"
      : "UNKNOWN";
  return {
    executionModel,
    circuitModel: am.quantum ? "UNSPECIFIED" : "NOT_APPLICABLE",
    qubitKind: am.quantum ? "UNSPECIFIED" : "UNKNOWN",
    parallelizationModel: "UNKNOWN",
    hardwareAssumptions: [...am.assumptions],
  };
}

/**
 * Record first-class attack resource assumptions.
 * Missing fields stay UNKNOWN — no optimistic defaults for quantities.
 */
export function recordAttackResourceAssumptions(
  store: CriResearchStore,
  input: AttackResourceAssumptionsInput,
): AttackResourceAssumptions {
  const claim = store.get().claims[input.claimId];
  if (!claim) throw new CriDomainError("NOT_FOUND", `claim ${input.claimId}`);
  const am = store.get().attackModels[input.attackModelId];
  if (!am) {
    throw new CriDomainError("NOT_FOUND", `attack model ${input.attackModelId}`);
  }
  const defaults = defaultAssumptionsFromAttackModel(am);
  const now = new Date().toISOString();
  const record: AttackResourceAssumptions = {
    id: newSrmId("resourceAssumptions", {
      seed:
        input.seed ??
        `${input.claimId}:${input.attackModelId}:${input.hardwareArchitecture ?? ""}:${input.parallelizationModel ?? ""}:${input.qubitKind ?? ""}`,
    }),
    version: 1,
    claimId: input.claimId,
    attackModelId: input.attackModelId,
    executionModel: input.executionModel ?? defaults.executionModel,
    hardwareArchitecture: input.hardwareArchitecture,
    hardwareAssumptions:
      input.hardwareAssumptions ?? defaults.hardwareAssumptions,
    circuitModel: input.circuitModel ?? defaults.circuitModel,
    circuitAssumptions: input.circuitAssumptions ?? [],
    gateAssumptions: input.gateAssumptions ?? [],
    qubitKind: input.qubitKind ?? defaults.qubitKind,
    logicalQubits: input.logicalQubits ?? unknownQty(),
    physicalQubits: input.physicalQubits ?? unknownQty(),
    parallelizationModel:
      input.parallelizationModel ?? defaults.parallelizationModel,
    parallelizationDegree: input.parallelizationDegree ?? unknownQty(),
    memory: input.memory ?? unknownQty(),
    time: input.time ?? unknownQty(),
    operationCount: input.operationCount ?? unknownQty(),
    errorCorrectionAssumptions: input.errorCorrectionAssumptions ?? [],
    overheadAssumptions: input.overheadAssumptions ?? [],
    uncertaintyClass: input.uncertaintyClass ?? "UNKNOWN",
    provenanceNotes: [
      ...(input.provenanceNotes ?? []),
      "Missing resource fields remain UNKNOWN — no optimistic defaults inserted",
    ],
    epistemicState: input.epistemicState ?? "ASSERTED_UNVERIFIED",
    lifecycle: "ACTIVE",
    createdAt: now,
  };

  // Supersede prior ACTIVE assumptions for same claim+attackModel (append-only)
  store.mutate((s) => {
    const invalidatedApp: string[] = [];
    for (const prior of Object.values(s.resourceAssumptions)) {
      if (
        prior.claimId === input.claimId &&
        prior.attackModelId === input.attackModelId &&
        prior.lifecycle === "ACTIVE" &&
        prior.id !== record.id
      ) {
        prior.lifecycle = "SUPERSEDED";
        prior.supersededById = record.id;
      }
    }
    // Invalidate dependent complexity analyses
    for (const ca of Object.values(s.complexityAnalyses)) {
      if (
        ca.claimId === input.claimId &&
        ca.lifecycle === "ACTIVE" &&
        ca.resourceAssumptionIds.some((id) => {
          const ra = s.resourceAssumptions[id];
          return ra?.attackModelId === input.attackModelId;
        })
      ) {
        ca.lifecycle = "INVALIDATED";
      }
    }
    // Invalidate ACTIVE applicability that depended on this claim's resource story
    for (const d of Object.values(s.applicability)) {
      if (d.claimId === input.claimId && d.lifecycle === "ACTIVE") {
        // Only invalidate when a prior resource-backed complexity analysis existed
        const hadResourceCa = Object.values(s.complexityAnalyses).some(
          (ca) =>
            ca.claimId === input.claimId &&
            ca.resourceAssumptionIds.length > 0,
        );
        if (hadResourceCa) {
          d.lifecycle = "INVALIDATED";
          d.invalidatedAt = now;
          d.invalidationReason =
            "Resource assumptions changed — prior applicability requires reassessment";
          invalidatedApp.push(d.id);
        }
      }
    }
    // ENG-10: invalidate impact records for this claim when resource assumptions change
    if (!s.impactRecords) s.impactRecords = {};
    if (!s.impactRuns) s.impactRuns = {};
    for (const rec of Object.values(s.impactRecords)) {
      if (rec.lifecycle === "ACTIVE" && rec.claimId === input.claimId) {
        rec.lifecycle = "INVALIDATED";
        rec.invalidatedAt = now;
        rec.invalidationReason =
          "Resource assumptions changed — prior impact requires reassessment";
      }
    }
    for (const run of Object.values(s.impactRuns)) {
      if (
        run.lifecycle === "ACTIVE" &&
        run.claimIds.includes(input.claimId)
      ) {
        run.lifecycle = "SUPERSEDED";
      }
    }
    s.resourceAssumptions[record.id] = record;
    if (invalidatedApp.length) {
      const corrId = newSrmId("correction", {
        seed: `res-change:${record.id}:${now}`,
      });
      s.corrections[corrId] = {
        id: corrId,
        kind: "resource_estimate_change",
        claimId: input.claimId,
        summary: `Resource assumptions updated for ${input.attackModelId}`,
        createdAt: now,
        invalidatedApplicabilityIds: invalidatedApp,
      };
    }
    store.appendHistory(s, {
      at: now,
      kind: "RESOURCE_ASSUMPTIONS_RECORDED",
      summary: `Recorded attack resource assumptions for ${input.claimId}`,
      refs: {
        resourceAssumptionsId: record.id,
        claimId: input.claimId,
        attackModelId: input.attackModelId,
      },
    });
  });

  return record;
}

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
  const resourceAssumptionIds: string[] = [];
  const resourceAssumptionSummaries: string[] = [];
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
      (r.lifecycle ?? "ACTIVE") === "ACTIVE" &&
      (!input.attackModelIds ||
        input.attackModelIds.includes(r.attackModelId)),
  );
  const assessments = Object.values(snap.attackAssessments).filter(
    (a) =>
      a.claimId === input.claimId &&
      (!input.attackModelIds ||
        input.attackModelIds.includes(a.attackModelId)),
  );
  const assumptionRecords = Object.values(snap.resourceAssumptions).filter(
    (a) =>
      a.claimId === input.claimId &&
      a.lifecycle === "ACTIVE" &&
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

  for (const ra of assumptionRecords) {
    resourceAssumptionIds.push(ra.id);
    attackModelIds.add(ra.attackModelId);
    epistemicStates.push(ra.epistemicState);
    const fp = resourceAssumptionFingerprint(ra);
    resourceAssumptionSummaries.push(fp);
    if (ra.executionModel === "CLASSICAL") hasConcreteClassical = true;
    if (ra.executionModel === "QUANTUM" || ra.executionModel === "HYBRID") {
      hasConcreteQuantum = true;
    }
    for (const h of ra.hardwareAssumptions) {
      if (/favorable/i.test(h) && !favorableAssumptions.includes(h)) {
        favorableAssumptions.push(h);
      }
    }
    // Missing critical quantum fields stay unknown — surface incomparability risk
    if (
      ra.executionModel === "QUANTUM" &&
      ra.circuitModel === "UNSPECIFIED"
    ) {
      refusedComparisons.push(
        "Quantum resource estimate missing explicit circuit model — treated as incomplete, not ranked",
      );
    }
    if (
      ra.qubitKind === "UNSPECIFIED" &&
      ra.executionModel === "QUANTUM"
    ) {
      refusedComparisons.push(
        "Qubit kind UNSPECIFIED — logical vs physical qubits not distinguished",
      );
    }
  }

  // Pairwise resource-assumption incomparability (refuse ranking)
  for (let i = 0; i < assumptionRecords.length; i++) {
    for (let j = i + 1; j < assumptionRecords.length; j++) {
      const cmp = resourceAssumptionsComparable(
        assumptionRecords[i]!,
        assumptionRecords[j]!,
      );
      if (!cmp.comparable) {
        comparability.push("INCOMPARABLE_RESOURCE_ASSUMPTIONS");
        for (const r of cmp.reasons) {
          const line = `Incomparable resource assumptions: ${r}`;
          if (!refusedComparisons.includes(line)) refusedComparisons.push(line);
        }
        refusedComparisons.push(
          "Refusing to rank resource estimates with incompatible hardware/circuit/parallelization assumptions",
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
  if (
    attackModelIds.size === 1 &&
    (hasAsymptotic || hasConcreteClassical || hasConcreteQuantum)
  ) {
    comparability.push("SAME_ATTACK_MODEL");
  }
  if (!hasAsymptotic && !hasConcreteClassical && !hasConcreteQuantum) {
    comparability.push("INSUFFICIENT_DATA");
    conflicts.push(
      "No asymptotic or concrete complexity evidence recorded for claim",
    );
  }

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
    // Only conflict if same qubitKind fingerprint — else incomparable
    const kinds = new Set(
      assumptionRecords
        .filter((a) => resources.some((r) => r.attackModelId === a.attackModelId))
        .map((a) => a.qubitKind),
    );
    if (kinds.size <= 1) {
      conflicts.push(
        `Multiple disagreeing quantum qubit estimates: ${[...new Set(qubitVals)].join(" | ")}`,
      );
      if (!comparability.includes("CONFLICTING_ESTIMATES")) {
        comparability.push("CONFLICTING_ESTIMATES");
      }
    } else {
      comparability.push("INCOMPARABLE_RESOURCE_ASSUMPTIONS");
      refusedComparisons.push(
        "Disagreeing qubit figures under different qubitKind — not ranked as conflict winner",
      );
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
    resourceAssumptionSummaries.length
      ? `resourceAssumptions=${resourceAssumptionSummaries.length}`
      : "resourceAssumptions=0",
    favorableAssumptions.length
      ? `favorableAssumptions=${favorableAssumptions.length}`
      : "favorableAssumptions=0",
    conflicts.length ? `conflicts=${conflicts.length}` : "conflicts=0",
  ];

  const analysis: AttackComplexityAnalysis = {
    id: newSrmId("complexityAnalysis", {
      seed: `${input.claimId}:${[...attackModelIds].sort().join(",")}:${conflicts.length}:${resourceAssumptionIds.join(",")}`,
    }),
    claimId: input.claimId,
    attackModelIds: [...attackModelIds],
    asymptoticSummary,
    classicalSummary,
    quantumSummary,
    favorableAssumptions,
    conflicts,
    refusedComparisons: [...new Set(refusedComparisons)],
    comparability: [...new Set(comparability)],
    overallEpistemicState: overall,
    summary: summaryParts.join("; "),
    complexityResultIds,
    resourceEstimateIds,
    resourceAssumptionIds,
    resourceAssumptionSummaries,
    lifecycle: "ACTIVE",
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
    resourceAssumptionsId?: string;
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
  if (input.resourceAssumptionsId) {
    const ra = store.get().resourceAssumptions[input.resourceAssumptionsId];
    if (!ra) {
      throw new CriDomainError(
        "NOT_FOUND",
        `resource assumptions ${input.resourceAssumptionsId}`,
      );
    }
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
    resourceAssumptionsId: input.resourceAssumptionsId,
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

export type { ResourceEstimate, AttackResourceAssumptions };
