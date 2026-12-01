/**
 * CRI-01 mathematical-foundation analysis.
 * Maps constructions → assumptions → problem families → foundations with
 * mandatory lattice discriminations. Does not fabricate math validation.
 *
 * ENG-08: surfaces PS ↔ AlgebraicStructure consistency outcomes (L-FA1).
 */
import { deterministicToken, newSrmId } from "./ids";
import { CriDomainError } from "./errors";
import {
  consistencyBlocksTrusted,
  evaluateStructureConsistency,
} from "./classification-consistency";
import type { CriResearchStore } from "./store";
import type {
  ClassificationConsistencyOutcome,
  FoundationAnalysis,
  FoundationClassCode,
  StructureClass,
} from "./types";

export interface FoundationAnalysisInput {
  subjectKind: FoundationAnalysis["subjectKind"];
  subjectId: string;
  /** Optional claimed problem-family text (e.g. CIRG saying "Ring-LWE") for gap detection. */
  claimedProblemFamilyHint?: string;
  /** Prior analysis this record supersedes (append-only correction). */
  supersedesAnalysisId?: string;
}

function persist(
  store: CriResearchStore,
  analysis: FoundationAnalysis,
): FoundationAnalysis {
  store.mutate((s) => {
    s.foundationAnalyses[analysis.id] = analysis;
    store.appendHistory(s, {
      at: analysis.createdAt,
      kind: "FOUNDATION_ANALYZED",
      summary: `Foundation analysis for ${analysis.subjectKind}:${analysis.subjectId} [${analysis.consistencyOutcome}]`,
      refs: {
        foundationAnalysisId: analysis.id,
        subjectId: analysis.subjectId,
        consistencyOutcome: analysis.consistencyOutcome,
      },
    });
  });
  return analysis;
}

/**
 * Analyze the mathematical foundation chain for a parameter set, algorithm family, or claim.
 * Never collapses "lattices" into a homogeneous security category.
 */
export function analyzeMathematicalFoundation(
  store: CriResearchStore,
  input: FoundationAnalysisInput,
): FoundationAnalysis {
  const snap = store.get();
  const discriminations: string[] = [];
  const mappingChain: string[] = [];
  const gaps: string[] = [];
  const warnings: string[] = [];
  const securityAssumptionIds: string[] = [];

  let foundationId: string | undefined;
  let foundationClassCode: FoundationClassCode | undefined;
  let problemFamilyId: string | undefined;
  let algebraicStructureId: string | undefined;
  let structureClass: StructureClass | undefined;
  let algorithmFamilyId: string | undefined;
  let parameterSetId: string | undefined;

  if (input.subjectKind === "parameterSet") {
    const ps = snap.parameterSets[input.subjectId];
    if (!ps) {
      throw new CriDomainError("NOT_FOUND", `parameter set ${input.subjectId}`);
    }
    parameterSetId = ps.id;
    algorithmFamilyId = ps.algorithmFamilyId;
    problemFamilyId = ps.problemFamilyId;
    structureClass = ps.structureClass;
    algebraicStructureId = ps.algebraicStructureId;
    mappingChain.push(`ParameterSet:${ps.publishedName} (${ps.id})`);
    mappingChain.push(`structureClass=${ps.structureClass}`);
    if (ps.ringDegree != null) mappingChain.push(`ringDegree=${ps.ringDegree}`);
    if (ps.moduleRank != null) mappingChain.push(`moduleRank=${ps.moduleRank}`);
    if (ps.modulusQ) mappingChain.push(`modulusQ=${ps.modulusQ}`);
  } else if (input.subjectKind === "algorithmFamily") {
    const af = snap.algorithmFamilies[input.subjectId];
    if (!af) {
      throw new CriDomainError(
        "NOT_FOUND",
        `algorithm family ${input.subjectId}`,
      );
    }
    algorithmFamilyId = af.id;
    problemFamilyId = af.problemFamilyId;
    foundationId = af.foundationId;
    mappingChain.push(`AlgorithmFamily:${af.name} (${af.id})`);
    if (af.constructionKind) {
      mappingChain.push(`constructionKind=${af.constructionKind}`);
    }
  } else {
    const claim = snap.claims[input.subjectId];
    if (!claim) {
      throw new CriDomainError("NOT_FOUND", `claim ${input.subjectId}`);
    }
    algorithmFamilyId = claim.algorithmFamilyId;
    problemFamilyId = claim.problemFamilyId;
    mappingChain.push(`ResearchClaim:${claim.title} (${claim.id})`);
    if (claim.parameterSetIds.length === 0) {
      gaps.push(
        "Claim has no exact ParameterSet bindings — family-only scope; cannot assert param-specific foundation impact",
      );
    } else if (claim.parameterSetIds.length === 1) {
      const ps = snap.parameterSets[claim.parameterSetIds[0]!];
      if (ps) {
        parameterSetId = ps.id;
        structureClass = ps.structureClass;
        algebraicStructureId = ps.algebraicStructureId ?? algebraicStructureId;
        problemFamilyId = problemFamilyId ?? ps.problemFamilyId;
        algorithmFamilyId = algorithmFamilyId ?? ps.algorithmFamilyId;
        mappingChain.push(
          `bound ParameterSet:${ps.publishedName} (${ps.id})`,
        );
      }
    } else {
      mappingChain.push(
        `bound ParameterSets=${claim.parameterSetIds.length} (multi-set; analyze each set for param-specific impact)`,
      );
      const classes = new Set<StructureClass>();
      for (const id of claim.parameterSetIds) {
        const ps = snap.parameterSets[id];
        if (ps) classes.add(ps.structureClass);
      }
      if (classes.size > 1) {
        gaps.push(
          "Claim spans multiple structure classes — do not collapse into one foundation verdict",
        );
      }
    }
  }

  if (algorithmFamilyId) {
    const af = snap.algorithmFamilies[algorithmFamilyId];
    if (af) {
      mappingChain.push(`AlgorithmFamily:${af.name}`);
      foundationId = foundationId ?? af.foundationId;
      problemFamilyId = problemFamilyId ?? af.problemFamilyId;
    }
  }

  if (problemFamilyId) {
    const pf = snap.problemFamilies[problemFamilyId];
    if (pf) {
      mappingChain.push(`ProblemFamily:${pf.name}`);
      foundationId = foundationId ?? pf.foundationId;
      for (const [id, sa] of Object.entries(snap.assumptions)) {
        if (sa.problemFamilyId === problemFamilyId) {
          securityAssumptionIds.push(id);
          mappingChain.push(`SecurityAssumption:${sa.name}`);
        }
      }
    } else {
      gaps.push(`ProblemFamily ${problemFamilyId} missing from catalog`);
    }
  } else {
    gaps.push("No ProblemFamily resolved — foundation chain incomplete");
  }

  let asMissing = false;
  if (algebraicStructureId) {
    const as = snap.algebraicStructures[algebraicStructureId];
    if (as) {
      mappingChain.push(`AlgebraicStructure:${as.name}`);
      // Do NOT silently prefer AS over PS for structureClass — consistency layer decides
      foundationId = foundationId ?? as.foundationId;
      discriminations.push(
        `ALGEBRAIC_STRUCTURE_BOUND:${as.structureClass}` +
          (as.moduleRank != null ? `:rank=${as.moduleRank}` : "") +
          (as.ringDegree != null ? `:degree=${as.ringDegree}` : ""),
      );
    } else {
      asMissing = true;
      gaps.push(
        `AlgebraicStructure ${algebraicStructureId} referenced but missing`,
      );
    }
  } else if (structureClass === "STRUCTURED_LATTICE") {
    gaps.push(
      "Structured lattice parameter set lacks AlgebraicStructure binding — ring degree / module rank discrimination incomplete",
    );
  }

  if (foundationId) {
    const f = snap.foundations[foundationId];
    if (f) {
      foundationClassCode = f.classCode;
      mappingChain.push(
        `MathematicalFoundation:${f.name} [${f.classCode}]`,
      );
    } else {
      gaps.push(`Foundation ${foundationId} missing from catalog`);
    }
  } else {
    gaps.push("No MathematicalFoundation resolved");
  }

  // Mandatory lattice discriminations
  if (foundationClassCode === "LATTICE" || structureClass) {
    if (structureClass === "STRUCTURED_LATTICE") {
      discriminations.push("STRUCTURED_vs_UNSTRUCTURED:STRUCTURED");
      warnings.push(
        "Structured lattice result must not be recorded as applying to unstructured LWE without explicit applicability",
      );
    } else if (structureClass === "UNSTRUCTURED_LATTICE") {
      discriminations.push("STRUCTURED_vs_UNSTRUCTURED:UNSTRUCTURED");
      warnings.push(
        "Unstructured LWE result must not silently generalize to ring/module constructions",
      );
    } else if (foundationClassCode === "LATTICE" && !structureClass) {
      gaps.push(
        "Lattice foundation without structureClass — structured vs unstructured discrimination incomplete",
      );
    }

    const pfName = problemFamilyId
      ? snap.problemFamilies[problemFamilyId]?.name
      : undefined;
    if (pfName) {
      const norm = pfName.toLowerCase().replace(/\s+/g, "-");
      if (/module-?lwe|mlwe/i.test(norm)) {
        discriminations.push("PROBLEM_FAMILY:MODULE_LWE");
        discriminations.push("MODULE_LWE_vs_RING_LWE:MODULE_LWE");
        discriminations.push("MODULE_LWE_vs_LWE:MODULE_LWE");
      } else if (/ring-?lwe|rlwe/i.test(norm)) {
        discriminations.push("PROBLEM_FAMILY:RING_LWE");
        discriminations.push("MODULE_LWE_vs_RING_LWE:RING_LWE");
      } else if (/^lwe$/i.test(norm) || /unstructured/i.test(norm)) {
        discriminations.push("PROBLEM_FAMILY:LWE");
        discriminations.push("MODULE_LWE_vs_LWE:LWE");
      } else {
        discriminations.push(`PROBLEM_FAMILY:${pfName}`);
      }
    }

    if (
      structureClass === "STRUCTURED_LATTICE" &&
      algebraicStructureId &&
      snap.algebraicStructures[algebraicStructureId]?.ringDegree != null &&
      snap.algebraicStructures[algebraicStructureId]?.moduleRank != null
    ) {
      discriminations.push(
        "SCALING_REGIME:FIXED_RING_DEGREE_VARYING_MODULE_RANK",
      );
    }
  }

  if (input.claimedProblemFamilyHint && problemFamilyId) {
    const bound = snap.problemFamilies[problemFamilyId]?.name ?? "";
    const hint = input.claimedProblemFamilyHint;
    if (
      /ring/i.test(hint) &&
      /module/i.test(bound) &&
      !/ring/i.test(bound)
    ) {
      gaps.push(
        `Claimed problem-family hint "${hint}" differs from bound ProblemFamily "${bound}" — Ring-LWE text must not silently bind as Module-LWE without explicit reconciliation`,
      );
      discriminations.push("CLAIMED_vs_BOUND_FAMILY:MISMATCH");
    } else if (
      /module/i.test(hint) &&
      /ring/i.test(bound) &&
      !/module/i.test(bound)
    ) {
      gaps.push(
        `Claimed problem-family hint "${hint}" differs from bound ProblemFamily "${bound}"`,
      );
      discriminations.push("CLAIMED_vs_BOUND_FAMILY:MISMATCH");
    } else {
      discriminations.push("CLAIMED_vs_BOUND_FAMILY:ALIGNED_OR_UNSPECIFIED");
    }
  }

  if (securityAssumptionIds.length === 0 && problemFamilyId) {
    warnings.push(
      "No SecurityAssumption bound to problem family — mapping chain incomplete for assumption-level analysis",
    );
  }

  warnings.push(
    "Foundation classification is identity/taxonomy metadata — not a security evaluation or vulnerability declaration",
  );

  // ENG-08 L-FA1 consistency
  let consistencyOutcome: ClassificationConsistencyOutcome =
    "INSUFFICIENT_INFORMATION";
  let consistencyRationale: string[] = [];
  let blocksTrustedConclusions = true;

  if (parameterSetId) {
    const ps = snap.parameterSets[parameterSetId]!;
    const as = algebraicStructureId
      ? snap.algebraicStructures[algebraicStructureId]
      : undefined;
    const cons = evaluateStructureConsistency({
      parameterSet: ps,
      algebraicStructure: as ?? null,
      algebraicStructureMissing: asMissing,
    });
    consistencyOutcome = cons.outcome;
    consistencyRationale = cons.rationale;
    blocksTrustedConclusions = cons.blocksTrustedConclusions;
    discriminations.push(`CONSISTENCY:${cons.outcome}`);
    for (const r of cons.rationale) {
      if (cons.outcome !== "CONSISTENT" && !gaps.includes(r)) gaps.push(r);
    }
  } else {
    consistencyOutcome = "INSUFFICIENT_INFORMATION";
    consistencyRationale = [
      "No ParameterSet in scope — structure consistency cannot be fully assessed",
    ];
    blocksTrustedConclusions = true;
    discriminations.push("CONSISTENCY:INSUFFICIENT_INFORMATION");
    gaps.push(...consistencyRationale);
  }

  if (blocksTrustedConclusions) {
    warnings.push(
      `Classification consistency=${consistencyOutcome} — must not silently support trusted APPLICABLE conclusions`,
    );
  }

  const analysis: FoundationAnalysis = {
    id: newSrmId("foundationAnalysis", {
      seed: `${input.subjectKind}:${input.subjectId}:${deterministicToken(input.claimedProblemFamilyHint ?? "")}:${consistencyOutcome}:${input.supersedesAnalysisId ?? ""}`,
    }),
    subjectKind: input.subjectKind,
    subjectId: input.subjectId,
    foundationId,
    foundationClassCode,
    problemFamilyId,
    algebraicStructureId,
    securityAssumptionIds,
    structureClass,
    discriminations,
    mappingChain,
    gaps,
    warnings,
    consistencyOutcome,
    consistencyRationale,
    blocksTrustedConclusions,
    supersedesAnalysisId: input.supersedesAnalysisId,
    createdAt: new Date().toISOString(),
  };

  return persist(store, analysis);
}

/** Convenience: analyze every ACTIVE parameter set in the catalog. */
export function analyzeCatalogFoundations(
  store: CriResearchStore,
): FoundationAnalysis[] {
  const out: FoundationAnalysis[] = [];
  for (const ps of Object.values(store.get().parameterSets)) {
    if (ps.lifecycle !== "ACTIVE") continue;
    out.push(
      analyzeMathematicalFoundation(store, {
        subjectKind: "parameterSet",
        subjectId: ps.id,
      }),
    );
  }
  return out;
}

/**
 * Correct a ParameterSet → AlgebraicStructure binding.
 * Append-only: writes a CorrectionEvent, updates the PS binding, and emits a new
 * FoundationAnalysis that supersedes the prior one. Does not rewrite history.
 */
export function correctParameterStructureBinding(
  store: CriResearchStore,
  input: {
    parameterSetId: string;
    algebraicStructureId: string | null;
    rationale: string;
    priorAnalysisId?: string;
  },
): { parameterSetId: string; analysis: FoundationAnalysis; correctionId: string } {
  const snap = store.get();
  const ps = snap.parameterSets[input.parameterSetId];
  if (!ps) {
    throw new CriDomainError("NOT_FOUND", `parameter set ${input.parameterSetId}`);
  }
  if (input.algebraicStructureId) {
    const as = snap.algebraicStructures[input.algebraicStructureId];
    if (!as) {
      throw new CriDomainError(
        "NOT_FOUND",
        `algebraic structure ${input.algebraicStructureId}`,
      );
    }
    const preview = evaluateStructureConsistency({
      parameterSet: {
        ...ps,
        algebraicStructureId: input.algebraicStructureId,
      },
      algebraicStructure: as,
    });
    if (preview.outcome === "CONTRADICTORY" || preview.outcome === "UNSUPPORTED_CLASSIFICATION") {
      throw new CriDomainError(
        "PROMOTION_REFUSED",
        `Refusing to bind contradictory/unsupported AlgebraicStructure: ${preview.outcome}`,
        { rationale: preview.rationale },
      );
    }
  }

  let correctionId = "";
  store.mutate((s) => {
    const now = new Date().toISOString();
    const target = s.parameterSets[input.parameterSetId];
    const prev = target.algebraicStructureId ?? null;
    target.algebraicStructureId = input.algebraicStructureId ?? undefined;
    correctionId = newSrmId("correction", {
      seed: `class-corr:${input.parameterSetId}:${prev}:${input.algebraicStructureId}:${now}`,
    });
    const invalidatedImpact: string[] = [];
    if (!s.impactRecords) s.impactRecords = {};
    if (!s.impactRuns) s.impactRuns = {};
    for (const rec of Object.values(s.impactRecords)) {
      if (rec.lifecycle !== "ACTIVE") continue;
      if (rec.explanation.parameterSetId === input.parameterSetId) {
        rec.lifecycle = "INVALIDATED";
        rec.invalidatedAt = now;
        rec.invalidationReason =
          "Parameter structure binding corrected — prior impact requires reassessment";
        invalidatedImpact.push(rec.id);
        const run = s.impactRuns[rec.assessmentRunId];
        if (run && run.lifecycle === "ACTIVE") run.lifecycle = "SUPERSEDED";
      }
    }
    s.corrections[correctionId] = {
      id: correctionId,
      kind: "classification_correction",
      parameterSetId: input.parameterSetId,
      summary: input.rationale,
      createdAt: now,
      invalidatedApplicabilityIds: invalidatedImpact,
    };
    store.appendHistory(s, {
      at: now,
      kind: "CLASSIFICATION_CORRECTED",
      summary: `Corrected AlgebraicStructure binding for ${input.parameterSetId}`,
      refs: {
        parameterSetId: input.parameterSetId,
        correctionId,
        priorAlgebraicStructureId: String(prev),
        newAlgebraicStructureId: String(input.algebraicStructureId),
      },
    });
  });

  const analysis = analyzeMathematicalFoundation(store, {
    subjectKind: "parameterSet",
    subjectId: input.parameterSetId,
    supersedesAnalysisId: input.priorAnalysisId,
  });

  return { parameterSetId: input.parameterSetId, analysis, correctionId };
}
