/**
 * Claim → parameter → asset applicability engine.
 * Family-level match never silently establishes parameter-specific vulnerability.
 */
import { newSrmId } from "./ids";
import { CriDomainError } from "./errors";
import { evaluateStructureConsistency } from "./classification-consistency";
import { APPLICABLE_ELIGIBLE_TRUST } from "./lifecycle";
import type { CriResearchStore } from "./store";
import type {
  ApplicabilityDetermination,
  ApplicabilityVerdict,
  AssetMatchInput,
  InventoryBinding,
  MatchQuality,
  ResearchClaim,
  ResearchSource,
  TrustClass,
} from "./types";

export interface EvaluateApplicabilityInput {
  claimId: string;
  /** Target parameter sets / assets to evaluate against. */
  targets: AssetMatchInput[];
  attackModelId?: string;
}

export interface EvaluateApplicabilityResult {
  determinations: ApplicabilityDetermination[];
  bindings: InventoryBinding[];
}

function activeSupportAndContradiction(store: CriResearchStore, claimId: string) {
  const snap = store.get();
  const links = Object.values(snap.evidenceLinks).filter(
    (l) => l.toClaimId === claimId && l.active,
  );
  const supporting = links.filter((l) =>
    l.kind === "SUPPORTS" || l.kind === "REPRODUCES",
  );
  const contradicting = links.filter((l) => l.kind === "CONTRADICTS");
  const retracting = links.filter((l) => l.kind === "RETRACTS");
  return { supporting, contradicting, retracting, snap };
}

function resolveMatchQuality(
  claim: ResearchClaim,
  target: AssetMatchInput,
  snap: ReturnType<CriResearchStore["get"]>,
): { matchQuality: MatchQuality; parameterSetId?: string; rationale: string[] } {
  const rationale: string[] = [];

  // Exact parameter set id match
  if (target.parameterSetId) {
    const ps = snap.parameterSets[target.parameterSetId];
    if (!ps || ps.lifecycle !== "ACTIVE") {
      return {
        matchQuality: "NONE",
        rationale: [`Target parameter set missing or inactive: ${target.parameterSetId}`],
      };
    }
    if (claim.parameterSetIds.includes(ps.id)) {
      return {
        matchQuality: "EXACT",
        parameterSetId: ps.id,
        rationale: [`Exact ParameterSet match: ${ps.publishedName}`],
      };
    }
    if (
      target.publishedParameterName &&
      claim.parameterSetIds.some(
        (id) => snap.parameterSets[id]?.publishedName === target.publishedParameterName,
      )
    ) {
      const hit = claim.parameterSetIds.find(
        (id) => snap.parameterSets[id]?.publishedName === target.publishedParameterName,
      )!;
      return {
        matchQuality: "EXACT",
        parameterSetId: hit,
        rationale: [`Exact publishedName match: ${target.publishedParameterName}`],
      };
    }
    // Same family, different params
    if (
      claim.algorithmFamilyId &&
      ps.algorithmFamilyId === claim.algorithmFamilyId
    ) {
      rationale.push(
        `Family match only (${snap.algorithmFamilies[claim.algorithmFamilyId]?.name ?? claim.algorithmFamilyId}); claim params=[${claim.parameterSetIds.map((id) => snap.parameterSets[id]?.publishedName).join(", ")}] vs asset ${ps.publishedName}`,
      );
      return {
        matchQuality: claim.parameterSetIds.length ? "PARTIAL_PARAMS" : "FAMILY_ONLY",
        parameterSetId: ps.id,
        rationale,
      };
    }
    if (
      claim.problemFamilyId &&
      ps.problemFamilyId === claim.problemFamilyId &&
      !claim.parameterSetIds.length
    ) {
      rationale.push(
        "Problem-family match without exact ParameterSet — fail closed",
      );
      return {
        matchQuality: "FAMILY_ONLY",
        parameterSetId: ps.id,
        rationale,
      };
    }
    return {
      matchQuality: "NONE",
      parameterSetId: ps.id,
      rationale: ["No family or parameter overlap"],
    };
  }

  // Published name without id
  if (target.publishedParameterName) {
    const byName = Object.values(snap.parameterSets).find(
      (p) =>
        p.publishedName === target.publishedParameterName &&
        p.lifecycle === "ACTIVE",
    );
    if (byName && claim.parameterSetIds.includes(byName.id)) {
      return {
        matchQuality: "EXACT",
        parameterSetId: byName.id,
        rationale: [`Matched publishedName ${byName.publishedName}`],
      };
    }
    if (
      byName &&
      claim.algorithmFamilyId &&
      byName.algorithmFamilyId === claim.algorithmFamilyId
    ) {
      return {
        matchQuality: "PARTIAL_PARAMS",
        parameterSetId: byName.id,
        rationale: [
          `Asset ${byName.publishedName} shares algorithm family but is not in claim ParameterSet list`,
        ],
      };
    }
  }

  // Family-only asset (no exact parameter identity on the asset side)
  if (target.algorithmFamilyId) {
    if (
      claim.algorithmFamilyId &&
      claim.algorithmFamilyId === target.algorithmFamilyId
    ) {
      return {
        matchQuality: "FAMILY_ONLY",
        rationale: [
          "Asset bound at algorithm-family granularity only — never silent APPLICABLE",
        ],
      };
    }
    if (
      claim.problemFamilyId &&
      snap.algorithmFamilies[target.algorithmFamilyId]?.problemFamilyId ===
        claim.problemFamilyId
    ) {
      return {
        matchQuality: "FAMILY_ONLY",
        rationale: [
          "Problem-family overlap (e.g. Module-LWE) without parameter identity — not vulnerability",
        ],
      };
    }
  }

  if (!target.parameterSetId && !target.publishedParameterName && !target.algorithmFamilyId) {
    return {
      matchQuality: "UNKNOWN",
      rationale: ["Missing parameter metadata on asset"],
    };
  }

  return {
    matchQuality: "NONE",
    rationale: ["No applicable match"],
  };
}

function practicalClaimsExploitability(claim: ResearchClaim): boolean {
  const practical = claim.dimensions.find((d) => d.code === "DIM_PRACTICAL");
  if (!practical) return false;
  if (practical.epistemicState === "NOT_APPLICABLE") return false;
  if (practical.value === null || practical.value === "false") return false;
  return true;
}

function practicalIndependentlyEstablished(claim: ResearchClaim): boolean {
  const practical = claim.dimensions.find((d) => d.code === "DIM_PRACTICAL");
  if (!practical) return false;
  if (practical.assertionKind === "INDEPENDENTLY_VERIFIED_FACT") return true;
  return (
    practical.epistemicState === "INDEPENDENTLY_SUPPORTED" &&
    practical.assertionKind !== "SOURCE_ASSERTION"
  );
}

/**
 * Eligibility for trusted APPLICABLE when practical exploitability is in play.
 * Quarantined / SOURCE_ASSERTION-only paths must not produce APPLICABLE.
 */
export function assessApplicableEligibility(args: {
  claim: ResearchClaim;
  source?: ResearchSource;
  supportingEvidenceTrust: TrustClass[];
}): { eligible: boolean; rationale: string[] } {
  const rationale: string[] = [];
  const trust = args.source?.trustClass ?? "UNTRUSTED";

  if (!APPLICABLE_ELIGIBLE_TRUST.has(trust)) {
    rationale.push(
      `Source trustClass=${trust} is not eligible for trusted APPLICABLE (require INTEGRITY_VERIFIED or REVIEW_ATTESTED)`,
    );
    return { eligible: false, rationale };
  }
  if (
    args.supportingEvidenceTrust.some((t) => !APPLICABLE_ELIGIBLE_TRUST.has(t))
  ) {
    rationale.push(
      "Supporting evidence includes non-eligible trust class — quarantined/untrusted evidence cannot support trusted APPLICABLE",
    );
    return { eligible: false, rationale };
  }
  if (practicalClaimsExploitability(args.claim)) {
    if (!practicalIndependentlyEstablished(args.claim)) {
      rationale.push(
        "DIM_PRACTICAL remains SOURCE_ASSERTION / ASSERTED_UNVERIFIED — recorded as research claim, not independently established practical exploitability",
      );
      return { eligible: false, rationale };
    }
  }
  return { eligible: true, rationale };
}

function verdictFromContext(args: {
  matchQuality: MatchQuality;
  claim: ResearchClaim;
  supporting: number;
  contradicting: number;
  retracting: number;
  sourceIntegrityFailed: boolean;
  sourceRetracted: boolean;
  missingClaimParams: boolean;
  source?: ResearchSource;
  supportingEvidenceTrust: TrustClass[];
}): { verdict: ApplicabilityVerdict; rationale: string[] } {
  const rationale: string[] = [];

  if (args.sourceIntegrityFailed) {
    return {
      verdict: "INSUFFICIENT_EVIDENCE",
      rationale: ["Source integrity failed — trusted conclusions blocked"],
    };
  }
  if (args.sourceRetracted || args.retracting > 0) {
    return {
      verdict: "INSUFFICIENT_EVIDENCE",
      rationale: ["Source or evidence retracted — prior exposure conclusions must not remain active"],
    };
  }
  if (args.contradicting > 0 && args.supporting > 0) {
    return {
      verdict: "CONFLICTING_EVIDENCE",
      rationale: [
        `Supporting links=${args.supporting}, contradicting links=${args.contradicting} — both retained; no automatic winner`,
      ],
    };
  }
  if (args.contradicting > 0 && args.supporting === 0) {
    return {
      verdict: "NOT_APPLICABLE",
      rationale: ["Only contradictory evidence linked"],
    };
  }
  if (args.supporting === 0) {
    return {
      verdict: "INSUFFICIENT_EVIDENCE",
      rationale: ["No active supporting evidence"],
    };
  }
  if (args.missingClaimParams && args.matchQuality !== "EXACT") {
    return {
      verdict: "INSUFFICIENT_EVIDENCE",
      rationale: ["Claim lacks exact ParameterSet metadata"],
    };
  }

  switch (args.matchQuality) {
    case "EXACT": {
      const practical = args.claim.dimensions.find((d) => d.code === "DIM_PRACTICAL");
      const onlyTheory =
        args.claim.dimensions.some(
          (d) =>
            (d.code === "DIM_ASYMPTOTIC" || d.code === "DIM_MATHEMATICAL_RESULT") &&
            d.epistemicState !== "UNKNOWN" &&
            d.epistemicState !== "NOT_APPLICABLE",
        ) &&
        (!practical ||
          practical.epistemicState === "NOT_APPLICABLE" ||
          practical.value === null ||
          practical.value === "false");

      if (onlyTheory) {
        rationale.push(
          "Exact parameter match for theoretical/asymptotic claim — partially applicable to research scope; not a practical vulnerability declaration",
        );
        return { verdict: "PARTIALLY_APPLICABLE", rationale };
      }

      // Practical (or non-theory) path: require trust eligibility for APPLICABLE
      const eligibility = assessApplicableEligibility({
        claim: args.claim,
        source: args.source,
        supportingEvidenceTrust: args.supportingEvidenceTrust,
      });
      if (!eligibility.eligible) {
        rationale.push(...eligibility.rationale);
        rationale.push(
          "Claim retained as SOURCE_ASSERTION / research record — INSUFFICIENT_EVIDENCE for trusted APPLICABLE",
        );
        return { verdict: "INSUFFICIENT_EVIDENCE", rationale };
      }

      rationale.push(
        "Exact ParameterSet match with eligibility-verified supporting evidence",
      );
      return { verdict: "APPLICABLE", rationale };
    }
    case "PARTIAL_PARAMS":
      rationale.push(
        "Parameter mismatch within family — PARTIALLY_APPLICABLE at best; never silent parameter-specific vulnerability",
      );
      return { verdict: "PARTIALLY_APPLICABLE", rationale };
    case "FAMILY_ONLY":
      rationale.push(
        "Family-level match must never silently establish parameter-specific vulnerability",
      );
      return { verdict: "NOT_APPLICABLE", rationale };
    case "UNKNOWN":
      return {
        verdict: "INSUFFICIENT_EVIDENCE",
        rationale: ["Insufficient parameter metadata to decide"],
      };
    case "NONE":
    default:
      return {
        verdict: "NOT_APPLICABLE",
        rationale: ["No parameter/family applicability"],
      };
  }
}

export function evaluateApplicability(
  store: CriResearchStore,
  input: EvaluateApplicabilityInput,
): EvaluateApplicabilityResult {
  const { supporting, contradicting, retracting, snap } =
    activeSupportAndContradiction(store, input.claimId);
  const claim = snap.claims[input.claimId];
  if (!claim) throw new CriDomainError("NOT_FOUND", `claim ${input.claimId}`);
  if (claim.lifecycle !== "ACTIVE") {
    throw new CriDomainError(
      "LIFECYCLE_VIOLATION",
      `claim not ACTIVE (${claim.lifecycle})`,
    );
  }

  const source = snap.sources[claim.sourceId];
  const supportingEvidenceTrust = supporting.map((l) => {
    const ev = snap.evidence[l.fromEvidenceId];
    return ev?.trustClass ?? ("UNTRUSTED" as TrustClass);
  });
  const determinations: ApplicabilityDetermination[] = [];
  const bindings: InventoryBinding[] = [];

  store.mutate((s) => {
    const now = new Date().toISOString();
    for (const target of input.targets) {
      const match = resolveMatchQuality(claim, target, s);
      let { verdict, rationale } = verdictFromContext({
        matchQuality: match.matchQuality,
        claim,
        supporting: supporting.length,
        contradicting: contradicting.length,
        retracting: retracting.length,
        sourceIntegrityFailed: Boolean(
          source?.integrityFailed || source?.trustClass === "INTEGRITY_FAILED",
        ),
        sourceRetracted: Boolean(source?.retracted),
        missingClaimParams: claim.parameterSetIds.length === 0,
        source,
        supportingEvidenceTrust,
      });

      const parameterSetId =
        match.parameterSetId ??
        target.parameterSetId ??
        Object.values(s.parameterSets).find(
          (p) => p.publishedName === target.publishedParameterName,
        )?.id;

      if (!parameterSetId && match.matchQuality !== "UNKNOWN" && match.matchQuality !== "FAMILY_ONLY") {
        // Still record UNKNOWN/INSUFFICIENT against a synthetic placeholder binding asset
      }

      const psId =
        parameterSetId ??
        `unresolved:${target.assetId}:${target.algorithmFamilyId ?? "none"}`;

      // ENG-08 L-FA1: contradictory/unsupported/insufficient PS↔AS cannot support trusted conclusions
      if (parameterSetId && !parameterSetId.startsWith("unresolved:")) {
        const ps = s.parameterSets[parameterSetId];
        if (ps) {
          const as = ps.algebraicStructureId
            ? s.algebraicStructures[ps.algebraicStructureId]
            : undefined;
          const cons = evaluateStructureConsistency({
            parameterSet: ps,
            algebraicStructure: as ?? null,
            algebraicStructureMissing: Boolean(
              ps.algebraicStructureId && !as,
            ),
          });
          if (cons.blocksTrustedConclusions) {
            if (
              verdict === "APPLICABLE" ||
              (cons.outcome === "CONTRADICTORY" ||
                cons.outcome === "UNSUPPORTED_CLASSIFICATION")
            ) {
              rationale = [
                ...rationale,
                ...cons.rationale,
                `Classification consistency=${cons.outcome} — blocking trusted applicability conclusion`,
              ];
              verdict = "INSUFFICIENT_EVIDENCE";
            } else if (cons.outcome === "INSUFFICIENT_INFORMATION") {
              rationale = [
                ...rationale,
                ...cons.rationale,
                "Structure metadata incomplete — recorded; trusted APPLICABLE remains blocked",
              ];
            }
          }
        }
      }

      const depEvidence = supporting.map((l) => l.fromEvidenceId);

      const baseSeed = `${input.claimId}:${target.assetId}:${psId}`;
      let detId = newSrmId("applicability", { seed: baseSeed });
      const prior = s.applicability[detId];
      let version = 1;
      // Never silently revive INVALIDATED historical conclusions — allocate a new record.
      if (prior && prior.lifecycle !== "ACTIVE") {
        version = prior.version + 1;
        detId = newSrmId("applicability", {
          seed: `${baseSeed}:reassess:v${version}`,
        });
      } else if (prior && prior.lifecycle === "ACTIVE") {
        version = prior.version;
      }

      const det: ApplicabilityDetermination = {
        id: detId,
        version,
        claimId: input.claimId,
        parameterSetId: psId,
        attackModelId: input.attackModelId ?? claim.attackModelId,
        assetId: target.assetId,
        matchQuality: match.matchQuality,
        verdict,
        lifecycle: "ACTIVE",
        rationale: [...match.rationale, ...rationale],
        dependentEvidenceIds: depEvidence,
        createdAt: now,
      };
      s.applicability[det.id] = det;
      determinations.push(det);

      if (parameterSetId && !parameterSetId.startsWith("unresolved:")) {
        const binding: InventoryBinding = {
          id: newSrmId("binding", {
            seed: `${parameterSetId}:${target.assetId}`,
          }),
          parameterSetId,
          assetId: target.assetId,
          assetLabel: target.assetLabel,
          matchQuality: match.matchQuality,
          lifecycle: "ACTIVE",
          createdAt: now,
        };
        s.bindings[binding.id] = binding;
        bindings.push(binding);
      }
    }

    store.appendHistory(s, {
      at: now,
      kind: "APPLICABILITY_EVALUATED",
      summary: `Evaluated applicability for ${input.claimId} against ${input.targets.length} target(s)`,
      refs: { claimId: input.claimId },
    });
  });

  return { determinations, bindings };
}

/** Hard rule helper used by tests: FAMILY_ONLY must not yield APPLICABLE. */
export function assertNoSilentFamilyApplicable(
  determinations: ApplicabilityDetermination[],
): void {
  for (const d of determinations) {
    if (d.matchQuality === "FAMILY_ONLY" && d.verdict === "APPLICABLE") {
      throw new CriDomainError(
        "PROMOTION_REFUSED",
        "FAMILY_ONLY match produced APPLICABLE — invariant violation",
        { determinationId: d.id },
      );
    }
  }
}
