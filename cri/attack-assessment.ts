/**
 * Attack assessment — orthogonal evidence categories.
 * Never automatically promotes asymptotic/theoretical results into practical exploitability.
 */
import { deterministicToken, newSrmId } from "./ids";
import { CriDomainError } from "./errors";
import {
  recordAttackResourceAssumptions,
  type AttackResourceAssumptionsInput,
} from "./complexity-analysis";
import { APPLICABLE_ELIGIBLE_TRUST } from "./lifecycle";
import type { CriResearchStore } from "./store";
import type {
  AttackAssessment,
  AttackResourceAssumptions,
  AssertionKind,
  ClaimDimensionCode,
  ComplexityResult,
  EpistemicState,
  ExperimentalDemonstration,
  PracticalityAssessment,
  ResourceEstimate,
} from "./types";

export interface AttackAssessmentInput {
  claimId: string;
  attackModelId: string;
  mathematicalResult?: {
    value: string;
    epistemicState: EpistemicState;
  };
  asymptotic?: {
    asymptoticClass: string;
    epistemicState: EpistemicState;
    notes?: string[];
  };
  classicalResources?: ResourceEstimate["classical"] & {
    epistemicState: EpistemicState;
    notes?: string[];
  };
  quantumResources?: ResourceEstimate["quantum"] & {
    epistemicState: EpistemicState;
    notes?: string[];
  };
  /** ENG-08 first-class resource assumptions (optional). */
  resourceAssumptions?: Omit<
    AttackResourceAssumptionsInput,
    "claimId" | "attackModelId"
  >;
  experimental?: {
    demonstrated: boolean;
    parameterSetIds: string[];
    summary: string;
    epistemicState: EpistemicState;
  };
  /**
   * Practical exploitability must be set explicitly.
   * Omitting leaves DIM_PRACTICAL as NOT_APPLICABLE / null.
   * INDEPENDENTLY_SUPPORTED / INDEPENDENTLY_VERIFIED_FACT require eligible source trust.
   */
  practical?: {
    practicalExploitability: boolean | null;
    epistemicState: EpistemicState;
    rationale: string;
    assertionKind?: AssertionKind;
  };
}

export interface AttackAssessmentResult {
  assessment: AttackAssessment;
  complexity?: ComplexityResult;
  resources?: ResourceEstimate;
  resourceAssumptions?: AttackResourceAssumptions;
  experiment?: ExperimentalDemonstration;
  practicality: PracticalityAssessment;
  refusedPromotions: string[];
}

function upsertDimension(
  store: CriResearchStore,
  claimId: string,
  code: ClaimDimensionCode,
  epistemicState: EpistemicState,
  value: string | null,
  assumptions: string[],
  limitations: string[],
): void {
  store.mutate((s) => {
    const claim = s.claims[claimId];
    if (!claim) throw new CriDomainError("NOT_FOUND", `claim ${claimId}`);
    const existing = claim.dimensions.find((d) => d.code === code);
    if (existing) {
      existing.epistemicState = epistemicState;
      existing.value = value;
      existing.assumptions = assumptions;
      existing.limitations = limitations;
    } else {
      claim.dimensions.push({
        id: newSrmId("dimension", { seed: `${claimId}:${code}:upd` }),
        code,
        epistemicState,
        assertionKind: "SOURCE_ASSERTION",
        value,
        assumptions,
        limitations,
        evidenceIds: [],
      });
    }
  });
}

/**
 * Record separated attack-assessment dimensions for a claim.
 * Refuses silent promotion: asymptotic ≠ practical; favorable quantum ≠ established fact.
 */
export function assessAttack(
  store: CriResearchStore,
  input: AttackAssessmentInput,
): AttackAssessmentResult {
  const claim = store.get().claims[input.claimId];
  if (!claim) throw new CriDomainError("NOT_FOUND", `claim ${input.claimId}`);
  if (claim.lifecycle !== "ACTIVE") {
    throw new CriDomainError(
      "LIFECYCLE_VIOLATION",
      `claim lifecycle ${claim.lifecycle}`,
    );
  }
  const am = store.get().attackModels[input.attackModelId];
  if (!am) {
    throw new CriDomainError("NOT_FOUND", `attack model ${input.attackModelId}`);
  }

  const refusedPromotions: string[] = [];
  let complexity: ComplexityResult | undefined;
  let resources: ResourceEstimate | undefined;
  let resourceAssumptions: AttackResourceAssumptions | undefined;
  let experiment: ExperimentalDemonstration | undefined;

  if (input.resourceAssumptions) {
    resourceAssumptions = recordAttackResourceAssumptions(store, {
      ...input.resourceAssumptions,
      claimId: input.claimId,
      attackModelId: input.attackModelId,
    });
  }

  if (input.mathematicalResult) {
    upsertDimension(
      store,
      input.claimId,
      "DIM_MATHEMATICAL_RESULT",
      input.mathematicalResult.epistemicState,
      input.mathematicalResult.value,
      [],
      ["Mathematical result recorded; not promoted to practical exploitability"],
    );
  }

  if (input.asymptotic) {
    complexity = {
      id: newSrmId("complexity", {
        seed: `${input.claimId}:asymp:${input.attackModelId}`,
      }),
      claimId: input.claimId,
      attackModelId: input.attackModelId,
      asymptoticClass: input.asymptotic.asymptoticClass,
      asymptotic: true,
      concrete: false,
      epistemicState: input.asymptotic.epistemicState,
      notes: [
        ...(input.asymptotic.notes ?? []),
        "Asymptotic complexity does not imply practical exploitability",
      ],
    };
    store.mutate((s) => {
      s.complexityResults[complexity!.id] = complexity!;
    });
    upsertDimension(
      store,
      input.claimId,
      "DIM_ASYMPTOTIC",
      input.asymptotic.epistemicState,
      input.asymptotic.asymptoticClass,
      am.assumptions,
      ["Not auto-promoted to DIM_PRACTICAL or concrete resource estimates"],
    );
    refusedPromotions.push(
      "DIM_ASYMPTOTIC → DIM_PRACTICAL refused (requires explicit practical assessment)",
    );
  }

  if (input.classicalResources || input.quantumResources) {
    const q = input.quantumResources;
    const epistemic =
      input.classicalResources?.epistemicState ??
      q?.epistemicState ??
      "ASSERTED_UNVERIFIED";

    // Favorable quantum assumptions stay ASSERTED_UNVERIFIED unless caller upgrades explicitly
    let qState = q?.epistemicState ?? epistemic;
    const favorable = q?.favorableAssumptions?.length
      ? q.favorableAssumptions
      : am.assumptions.filter((a) => /favorable/i.test(a));
    if (q && favorable.length && qState === "INDEPENDENTLY_SUPPORTED") {
      refusedPromotions.push(
        "Quantum estimate with favorable assumptions cannot be recorded as INDEPENDENTLY_SUPPORTED without separate authorization — downgraded to ASSERTED_UNVERIFIED",
      );
      qState = "ASSERTED_UNVERIFIED";
    }

    resources = {
      id: newSrmId("resource", {
        seed: `${input.claimId}:res:${input.attackModelId}`,
      }),
      claimId: input.claimId,
      attackModelId: input.attackModelId,
      classical: input.classicalResources
        ? {
            time: input.classicalResources.time,
            memory: input.classicalResources.memory,
            uncertaintyClass: input.classicalResources.uncertaintyClass,
          }
        : undefined,
      quantum: q
        ? {
            qubits: q.qubits,
            gates: q.gates,
            depth: q.depth,
            uncertaintyClass: q.uncertaintyClass,
            favorableAssumptions: favorable,
          }
        : undefined,
      resourceAssumptionsId: resourceAssumptions?.id,
      epistemicState: q ? qState : epistemic,
      lifecycle: "ACTIVE",
      notes: [
        ...(input.classicalResources?.notes ?? []),
        ...(q?.notes ?? []),
        ...(favorable.length
          ? ["Favorable assumptions present — not established fact"]
          : []),
      ],
    };
    store.mutate((s) => {
      s.resourceEstimates[resources!.id] = resources!;
    });

    if (input.classicalResources) {
      upsertDimension(
        store,
        input.claimId,
        "DIM_CLASSICAL_RESOURCES",
        input.classicalResources.epistemicState,
        input.classicalResources.time ?? "stated",
        [],
        ["Concrete classical estimate; independent of practical exploitability flag"],
      );
    }
    if (q) {
      upsertDimension(
        store,
        input.claimId,
        "DIM_QUANTUM_RESOURCES",
        qState,
        q.qubits ?? "stated",
        favorable,
        [
          "Concrete quantum estimate under stated assumptions",
          "Not auto-promoted to established fact or practical exploitability",
        ],
      );
      refusedPromotions.push(
        "DIM_QUANTUM_RESOURCES → established fact refused when favorable assumptions present",
      );
    }
  }

  if (input.experimental) {
    experiment = {
      id: newSrmId("experiment", { seed: `${input.claimId}:xd` }),
      claimId: input.claimId,
      parameterSetIds: input.experimental.parameterSetIds,
      demonstrated: input.experimental.demonstrated,
      epistemicState: input.experimental.epistemicState,
      summary: input.experimental.summary,
    };
    store.mutate((s) => {
      s.experiments[experiment!.id] = experiment!;
    });
    upsertDimension(
      store,
      input.claimId,
      "DIM_EXPERIMENTAL",
      input.experimental.epistemicState,
      input.experimental.demonstrated ? "demonstrated" : "not-demonstrated",
      [],
      [input.experimental.summary],
    );
  }

  // Practicality: explicit only; never inferred
  const derivedFrom: ClaimDimensionCode[] = [];
  if (input.asymptotic) derivedFrom.push("DIM_ASYMPTOTIC");
  if (input.classicalResources) derivedFrom.push("DIM_CLASSICAL_RESOURCES");
  if (input.quantumResources) derivedFrom.push("DIM_QUANTUM_RESOURCES");
  if (input.experimental) derivedFrom.push("DIM_EXPERIMENTAL");
  if (input.mathematicalResult) derivedFrom.push("DIM_MATHEMATICAL_RESULT");

  let practicality: PracticalityAssessment;
  if (input.practical) {
    const source = store.get().sources[claim.sourceId];
    let pracState = input.practical.epistemicState;
    let assertionKind: AssertionKind =
      input.practical.assertionKind ?? "SOURCE_ASSERTION";
    const wantsIndependent =
      pracState === "INDEPENDENTLY_SUPPORTED" ||
      assertionKind === "INDEPENDENTLY_VERIFIED_FACT";
    if (
      wantsIndependent &&
      (!source || !APPLICABLE_ELIGIBLE_TRUST.has(source.trustClass))
    ) {
      refusedPromotions.push(
        "SOURCE_ASSERTION alone cannot establish practical exploitability — independent mark refused under non-eligible trust",
      );
      pracState = "ASSERTED_UNVERIFIED";
      assertionKind = "SOURCE_ASSERTION";
    }
    practicality = {
      id: newSrmId("practicality", { seed: `${input.claimId}:pa` }),
      claimId: input.claimId,
      epistemicState: pracState,
      practicalExploitability: input.practical.practicalExploitability,
      rationale: input.practical.rationale,
      derivedFromDimensionCodes: ["DIM_PRACTICAL"],
    };
    store.mutate((s) => {
      const c = s.claims[input.claimId];
      const existing = c.dimensions.find((d) => d.code === "DIM_PRACTICAL");
      if (existing) {
        existing.epistemicState = pracState;
        existing.assertionKind = assertionKind;
        existing.value =
          input.practical!.practicalExploitability === null
            ? null
            : String(input.practical!.practicalExploitability);
        existing.limitations = [input.practical!.rationale];
      } else {
        c.dimensions.push({
          id: newSrmId("dimension", { seed: `${input.claimId}:DIM_PRACTICAL:pa` }),
          code: "DIM_PRACTICAL",
          epistemicState: pracState,
          assertionKind,
          value:
            input.practical!.practicalExploitability === null
              ? null
              : String(input.practical!.practicalExploitability),
          limitations: [input.practical!.rationale],
          evidenceIds: [],
        });
      }
    });
  } else {
    // Default refuse promotion
    if (input.asymptotic || input.mathematicalResult) {
      refusedPromotions.push(
        "Theoretical/asymptotic improvement must not be represented as practical exploitability",
      );
    }
    practicality = {
      id: newSrmId("practicality", { seed: `${input.claimId}:pa-default` }),
      claimId: input.claimId,
      epistemicState: "NOT_APPLICABLE",
      practicalExploitability: null,
      rationale:
        "No explicit practical exploitability assessment; other dimensions left unpromoted",
      derivedFromDimensionCodes: derivedFrom,
    };
    upsertDimension(
      store,
      input.claimId,
      "DIM_PRACTICAL",
      "NOT_APPLICABLE",
      null,
      [],
      [practicality.rationale],
    );
  }

  const now = new Date().toISOString();
  const assessment: AttackAssessment = {
    id: `srm-atk-${deterministicToken(`${input.claimId}:${input.attackModelId}`)}`,
    version: 1,
    claimId: input.claimId,
    attackModelId: input.attackModelId,
    mathematicalResult: input.mathematicalResult
      ? {
          epistemicState: input.mathematicalResult.epistemicState,
          value: input.mathematicalResult.value,
        }
      : undefined,
    asymptoticComplexity: input.asymptotic
      ? {
          epistemicState: input.asymptotic.epistemicState,
          value: input.asymptotic.asymptoticClass,
        }
      : undefined,
    classicalResources: input.classicalResources
      ? {
          epistemicState: input.classicalResources.epistemicState,
          time: input.classicalResources.time,
          memory: input.classicalResources.memory,
          uncertaintyClass: input.classicalResources.uncertaintyClass,
        }
      : undefined,
    quantumResources: input.quantumResources
      ? {
          epistemicState:
            resources?.epistemicState ?? input.quantumResources.epistemicState,
          qubits: input.quantumResources.qubits,
          gates: input.quantumResources.gates,
          depth: input.quantumResources.depth,
          uncertaintyClass: input.quantumResources.uncertaintyClass,
          favorableAssumptions:
            input.quantumResources.favorableAssumptions ??
            am.assumptions.filter((a) => /favorable/i.test(a)),
        }
      : undefined,
    experimentalDemonstration: input.experimental
      ? {
          epistemicState: input.experimental.epistemicState,
          demonstrated: input.experimental.demonstrated,
          summary: input.experimental.summary,
        }
      : undefined,
    practicalExploitability: {
      epistemicState: practicality.epistemicState,
      practical: practicality.practicalExploitability,
      rationale: practicality.rationale,
    },
    refusedPromotions,
    complexityResultId: complexity?.id,
    resourceEstimateId: resources?.id,
    experimentId: experiment?.id,
    practicalityId: practicality.id,
    createdAt: now,
  };

  store.mutate((s) => {
    s.practicality[practicality.id] = practicality;
    // Deterministic upsert by assessment id
    s.attackAssessments[assessment.id] = assessment;
    store.appendHistory(s, {
      at: now,
      kind: "ATTACK_ASSESSED",
      summary: `Attack assessment for ${input.claimId}`,
      refs: {
        claimId: input.claimId,
        attackModelId: input.attackModelId,
        attackAssessmentId: assessment.id,
      },
    });
  });

  return {
    assessment,
    complexity,
    resources,
    resourceAssumptions,
    experiment,
    practicality,
    refusedPromotions,
  };
}

