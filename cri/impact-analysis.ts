/**
 * CRI-ENGINEERING-10 — research→asset impact analysis.
 * Multi-asset, explainable outcomes. Taxonomy proximity ≠ applicability.
 * POTENTIAL_APPLICABILITY is never a confirmed vulnerability declaration.
 */
import { createHash } from "node:crypto";
import { digestCanonical, newSrmId } from "./ids";
import { CriDomainError } from "./errors";
import {
  evaluateApplicability,
  type EvaluateApplicabilityResult,
} from "./applicability";
import { analyzeMathematicalFoundation } from "./foundation-analysis";
import {
  analyzeAttackComplexity,
  resourceAssumptionFingerprint,
} from "./complexity-analysis";
import {
  claimDecisionContentDigest,
  ensureClaimContentDigest,
  reconcileStaleImpactAgainstClaims,
} from "./claim-content";
import { APPLICABLE_ELIGIBLE_TRUST } from "./lifecycle";
import type { CriResearchStore } from "./store";
import type {
  AssetImpactExplanation,
  AssetImpactRecord,
  AssetMatchInput,
  ImpactAssessmentRun,
  ImpactOutcome,
  ApplicabilityVerdict,
  TrustClass,
} from "./types";

export const IMPACT_EVIDENCE_REQUIREMENTS: Record<ImpactOutcome, string> = {
  CONFIRMED_APPLICABILITY:
    "Requires EXACT parameter match, ACTIVE supporting evidence, source trust INTEGRITY_VERIFIED|REVIEW_ATTESTED, structure consistency CONSISTENT, and eligibility-verified practical/exploitability path when practical claims are in play. Not issued from SOURCE_ASSERTION-only or theoretical-only dimensions.",
  POTENTIAL_APPLICABILITY:
    "Exact or partial parameter relevance for theoretical/asymptotic/research-scoped claims, or partial-params family match. Does NOT mean confirmed practical vulnerability or production exposure.",
  NOT_APPLICABLE:
    "No parameter/family match, family-only match fail-closed, or contradictory evidence without support.",
  INSUFFICIENT_EVIDENCE:
    "Missing supporting evidence, missing inventory/claim parameters, structure consistency blocking trusted conclusions, or eligibility failures that are not quarantine-classified.",
  CONFLICTING_EVIDENCE:
    "Active supporting and contradicting evidence links both present — both retained; no automatic winner.",
  QUARANTINED_EVIDENCE:
    "Source or supporting evidence is QUARANTINED, UNTRUSTED, or INTEGRITY_FAILED — recorded for visibility; cannot support confirmed impact.",
};

function emptySummary(): Record<ImpactOutcome, number> {
  return {
    CONFIRMED_APPLICABILITY: 0,
    POTENTIAL_APPLICABILITY: 0,
    NOT_APPLICABLE: 0,
    INSUFFICIENT_EVIDENCE: 0,
    CONFLICTING_EVIDENCE: 0,
    QUARANTINED_EVIDENCE: 0,
  };
}

/**
 * Map underlying applicability + trust/consistency into ENG-10 impact outcomes.
 */
export function mapToImpactOutcome(args: {
  verdict: ApplicabilityVerdict;
  sourceTrust: TrustClass;
  supportingEvidenceTrust: TrustClass[];
  structureBlocksTrusted: boolean;
  consistencyOutcome?: string;
}): { outcome: ImpactOutcome; notes: string[] } {
  const notes: string[] = [];
  const quarantinedTrust =
    args.sourceTrust === "QUARANTINED" ||
    args.sourceTrust === "UNTRUSTED" ||
    args.sourceTrust === "INTEGRITY_FAILED" ||
    args.supportingEvidenceTrust.some(
      (t) =>
        t === "QUARANTINED" ||
        t === "UNTRUSTED" ||
        t === "INTEGRITY_FAILED",
    );

  if (args.verdict === "CONFLICTING_EVIDENCE") {
    return {
      outcome: "CONFLICTING_EVIDENCE",
      notes: [IMPACT_EVIDENCE_REQUIREMENTS.CONFLICTING_EVIDENCE],
    };
  }

  if (quarantinedTrust) {
    // Quarantine visibility wins over confirmed; potential may still be labeled quarantined
    if (
      args.verdict === "APPLICABLE" ||
      args.verdict === "PARTIALLY_APPLICABLE" ||
      args.verdict === "INSUFFICIENT_EVIDENCE"
    ) {
      notes.push(
        `Source/evidence trust=${args.sourceTrust} — quarantined/untrusted path cannot confirm impact`,
      );
      return {
        outcome: "QUARANTINED_EVIDENCE",
        notes: [...notes, IMPACT_EVIDENCE_REQUIREMENTS.QUARANTINED_EVIDENCE],
      };
    }
  }

  if (args.verdict === "NOT_APPLICABLE") {
    return {
      outcome: "NOT_APPLICABLE",
      notes: [IMPACT_EVIDENCE_REQUIREMENTS.NOT_APPLICABLE],
    };
  }

  if (args.verdict === "PARTIALLY_APPLICABLE") {
    notes.push(
      "Underlying PARTIALLY_APPLICABLE mapped to POTENTIAL_APPLICABILITY — not a confirmed vulnerability",
    );
    return {
      outcome: "POTENTIAL_APPLICABILITY",
      notes: [...notes, IMPACT_EVIDENCE_REQUIREMENTS.POTENTIAL_APPLICABILITY],
    };
  }

  if (args.verdict === "INSUFFICIENT_EVIDENCE") {
    if (args.structureBlocksTrusted) {
      notes.push(
        `Structure consistency=${args.consistencyOutcome ?? "blocking"} — trusted confirmation refused`,
      );
    }
    return {
      outcome: "INSUFFICIENT_EVIDENCE",
      notes: [...notes, IMPACT_EVIDENCE_REQUIREMENTS.INSUFFICIENT_EVIDENCE],
    };
  }

  // APPLICABLE
  if (!APPLICABLE_ELIGIBLE_TRUST.has(args.sourceTrust) || quarantinedTrust) {
    return {
      outcome: "QUARANTINED_EVIDENCE",
      notes: [
        "APPLICABLE path without eligible trust — recorded as QUARANTINED_EVIDENCE",
        IMPACT_EVIDENCE_REQUIREMENTS.QUARANTINED_EVIDENCE,
      ],
    };
  }
  if (args.structureBlocksTrusted) {
    return {
      outcome: "INSUFFICIENT_EVIDENCE",
      notes: [
        "Structure consistency blocks trusted confirmation despite applicability match",
        IMPACT_EVIDENCE_REQUIREMENTS.INSUFFICIENT_EVIDENCE,
      ],
    };
  }
  return {
    outcome: "CONFIRMED_APPLICABILITY",
    notes: [IMPACT_EVIDENCE_REQUIREMENTS.CONFIRMED_APPLICABILITY],
  };
}

export interface ResearchToAssetImpactInput {
  /** Claims to evaluate; default = all ACTIVE claims (optionally filtered by sourceIds). */
  claimIds?: string[];
  sourceIds?: string[];
  inventory: AssetMatchInput[];
  /** Optional run seed for deterministic ids. */
  seed?: string;
}

export interface ResearchToAssetImpactResult {
  run: ImpactAssessmentRun;
  records: AssetImpactRecord[];
  limitations: string[];
  warnings: string[];
  durationMs: number;
}

function inventoryDigest(assets: AssetMatchInput[]): string {
  return digestCanonical(
    assets
      .map((a) => ({
        assetId: a.assetId,
        algorithmFamilyId: a.algorithmFamilyId ?? null,
        parameterSetId: a.parameterSetId ?? null,
        publishedParameterName: a.publishedParameterName ?? null,
        problemFamilyId: a.problemFamilyId ?? null,
        inventoryProvenance: a.inventoryProvenance ?? null,
      }))
      .sort((a, b) => a.assetId.localeCompare(b.assetId)),
  );
}

/**
 * Invalidate ACTIVE impact records for the given claim ids.
 */
export function invalidateImpactRecordsForClaims(
  store: CriResearchStore,
  claimIds: string[],
  reason: string,
): string[] {
  const invalidated: string[] = [];
  const set = new Set(claimIds);
  store.mutate((s) => {
    const now = new Date().toISOString();
    for (const rec of Object.values(s.impactRecords)) {
      if (rec.lifecycle !== "ACTIVE") continue;
      if (!set.has(rec.claimId)) continue;
      rec.lifecycle = "INVALIDATED";
      rec.invalidatedAt = now;
      rec.invalidationReason = reason;
      invalidated.push(rec.id);
    }
    for (const run of Object.values(s.impactRuns)) {
      if (run.lifecycle !== "ACTIVE") continue;
      if (run.claimIds.some((id) => set.has(id))) {
        // Mark run superseded when any claim invalidated — historical records retained
        run.lifecycle = "SUPERSEDED";
      }
    }
    if (invalidated.length) {
      store.appendHistory(s, {
        at: now,
        kind: "IMPACT_INVALIDATED",
        summary: reason,
        refs: { count: String(invalidated.length) },
      });
    }
  });
  return invalidated;
}

function buildExplanation(
  store: CriResearchStore,
  args: {
    claimId: string;
    asset: AssetMatchInput;
    matchQuality: import("./types").MatchQuality;
    parameterSetId?: string;
    verdict: ApplicabilityVerdict;
    applicabilityRationale: string[];
    outcome: ImpactOutcome;
    outcomeNotes: string[];
  },
): AssetImpactExplanation {
  const snap = store.get();
  const claim = snap.claims[args.claimId]!;
  const source = snap.sources[claim.sourceId];
  const links = Object.values(snap.evidenceLinks).filter(
    (l) => l.toClaimId === args.claimId && l.active,
  );
  const supporting = links.filter(
    (l) => l.kind === "SUPPORTS" || l.kind === "REPRODUCES",
  );
  const contradicting = links.filter((l) => l.kind === "CONTRADICTS");
  const evidenceIds = supporting.map((l) => l.fromEvidenceId);
  const evidenceSummaries = evidenceIds.map(
    (id) => snap.evidence[id]?.summary ?? id,
  );
  const contradictoryEvidence = contradicting.map((l) => {
    const ev = snap.evidence[l.fromEvidenceId];
    return ev?.summary ?? l.fromEvidenceId;
  });

  const afId = claim.algorithmFamilyId;
  const af = afId ? snap.algorithmFamilies[afId] : undefined;
  const psId = args.parameterSetId;
  const ps = psId ? snap.parameterSets[psId] : undefined;

  let foundationId: string | undefined;
  let foundationClassCode: AssetImpactExplanation["foundationClassCode"];
  let structureClass = ps?.structureClass;
  let consistencyOutcome: AssetImpactExplanation["consistencyOutcome"];
  const mathematicalAssumptions: string[] = [];

  if (psId && snap.parameterSets[psId]) {
    const fa = analyzeMathematicalFoundation(store, {
      subjectKind: "parameterSet",
      subjectId: psId,
    });
    foundationId = fa.foundationId;
    foundationClassCode = fa.foundationClassCode;
    structureClass = fa.structureClass ?? structureClass;
    consistencyOutcome = fa.consistencyOutcome;
    mathematicalAssumptions.push(...fa.consistencyRationale.slice(0, 3));
  } else if (afId) {
    const fa = analyzeMathematicalFoundation(store, {
      subjectKind: "algorithmFamily",
      subjectId: afId,
    });
    foundationId = fa.foundationId;
    foundationClassCode = fa.foundationClassCode;
    consistencyOutcome = fa.consistencyOutcome;
  }

  const amId = claim.attackModelId;
  const am = amId ? snap.attackModels[amId] : undefined;
  const resourceAssumptionIds: string[] = [];
  const resourceAssumptionSummaries: string[] = [];
  for (const ra of Object.values(snap.resourceAssumptions)) {
    if (ra.claimId !== args.claimId || ra.lifecycle !== "ACTIVE") continue;
    resourceAssumptionIds.push(ra.id);
    resourceAssumptionSummaries.push(resourceAssumptionFingerprint(ra));
  }

  // Ensure complexity analysis exists for resource context (idempotent-ish)
  if (Object.keys(snap.attackAssessments).some((k) => snap.attackAssessments[k].claimId === args.claimId) ||
      Object.values(snap.complexityResults).some((c) => c.claimId === args.claimId) ||
      resourceAssumptionIds.length) {
    try {
      analyzeAttackComplexity(store, { claimId: args.claimId });
    } catch {
      /* claim may lack attack model — leave empty */
    }
  }

  const missingEvidence: string[] = [];
  if (supporting.length === 0) {
    missingEvidence.push("No ACTIVE supporting/reproducing evidence links");
  }
  if (!psId && args.matchQuality !== "FAMILY_ONLY" && args.matchQuality !== "NONE") {
    missingEvidence.push("Inventory/claim parameter identity unresolved");
  }
  if (consistencyOutcome === "INSUFFICIENT_INFORMATION") {
    missingEvidence.push("AlgebraicStructure / structure metadata incomplete");
  }
  if (resourceAssumptionIds.length === 0 && am?.concrete) {
    missingEvidence.push(
      "No AttackResourceAssumptions recorded for concrete attack model",
    );
  }

  const inclusionReasons: string[] = [];
  const exclusionReasons: string[] = [];
  for (const r of args.applicabilityRationale) {
    if (
      /match|Exact|partial|supporting|eligible|PARTIALLY|potential/i.test(r) &&
      !/never|not |refuse|block|fail|missing|insuffic|quarant/i.test(r)
    ) {
      inclusionReasons.push(r);
    } else {
      exclusionReasons.push(r);
    }
  }
  for (const n of args.outcomeNotes) {
    if (args.outcome === "CONFIRMED_APPLICABILITY" || args.outcome === "POTENTIAL_APPLICABILITY") {
      inclusionReasons.push(n);
    } else {
      exclusionReasons.push(n);
    }
  }
  if (args.outcome === "NOT_APPLICABLE" && inclusionReasons.length === 0) {
    exclusionReasons.push("Asset excluded: no applicable claim↔parameter binding");
  }

  // Taxonomy proximity disclaimer
  exclusionReasons.push(
    "Taxonomy proximity (shared foundation/family alone) is never treated as proof of applicability",
  );

  return {
    claimId: claim.id,
    claimTitle: claim.title,
    sourceId: claim.sourceId,
    sourceTitle: source?.title,
    sourceTrustClass: source?.trustClass ?? "UNTRUSTED",
    evidenceIds,
    evidenceSummaries,
    algorithmFamilyId: afId,
    algorithmFamilyName: af?.name,
    parameterSetId: psId,
    parameterSetName: ps?.publishedName,
    matchQuality: args.matchQuality,
    foundationId,
    foundationClassCode,
    structureClass,
    consistencyOutcome,
    attackModelId: amId,
    attackModelName: am?.name,
    resourceAssumptionIds,
    resourceAssumptionSummaries,
    mathematicalAssumptions,
    missingEvidence,
    contradictoryEvidence,
    inclusionReasons: [...new Set(inclusionReasons)],
    exclusionReasons: [...new Set(exclusionReasons)],
    underlyingApplicabilityVerdict: args.verdict,
    evidenceRequirementsNote: IMPACT_EVIDENCE_REQUIREMENTS[args.outcome],
  };
}

/**
 * End-to-end multi-asset research→impact analysis.
 * Binds each record to the claim decision-content digest assessed (ENG-12).
 * Refuses to activate results if claim content changed mid-assessment.
 * Never reactivates INVALIDATED historical records.
 */
export function analyzeResearchToAssetImpact(
  store: CriResearchStore,
  input: ResearchToAssetImpactInput,
): ResearchToAssetImpactResult {
  const t0 = Date.now();
  // Fail-closed: drop ACTIVE impacts whose bound digest no longer matches
  reconcileStaleImpactAgainstClaims(store);

  const snap = store.get();
  if (!input.inventory.length) {
    throw new CriDomainError("INVALID_ARGUMENT", "inventory must be non-empty");
  }

  let claimIds = input.claimIds;
  if (!claimIds || claimIds.length === 0) {
    claimIds = Object.values(snap.claims)
      .filter((c) => {
        if (c.lifecycle !== "ACTIVE") return false;
        if (input.sourceIds?.length) {
          return input.sourceIds.includes(c.sourceId);
        }
        return true;
      })
      .map((c) => c.id)
      .sort();
  }
  if (!claimIds.length) {
    throw new CriDomainError("NOT_FOUND", "no ACTIVE claims to evaluate");
  }

  for (const id of claimIds) {
    if (!snap.claims[id] || snap.claims[id].lifecycle !== "ACTIVE") {
      throw new CriDomainError("NOT_FOUND", `ACTIVE claim ${id}`);
    }
  }

  // Capture digests at assessment start (concurrency/ordering gate)
  const assessedDigests: Record<string, string> = {};
  const assessedVersions: Record<string, number> = {};
  store.mutate((s) => {
    for (const id of claimIds) {
      const c = ensureClaimContentDigest(s.claims[id]!);
      c.contentDigest = claimDecisionContentDigest(c);
      if (c.contentVersion == null) c.contentVersion = 1;
      assessedDigests[id] = c.contentDigest!;
      assessedVersions[id] = c.contentVersion;
    }
  });

  const warnings: string[] = [];
  const limitations = [
    "Impact analysis does not declare production vulnerabilities",
    "POTENTIAL_APPLICABILITY ≠ confirmed practical exploitability",
    "QUARANTINED_EVIDENCE is visibility-only — not confirmation",
    "Taxonomy proximity is never proof of applicability",
    "CRI-00 disposition unchanged; Phase 3 unauthorized",
    "No automated cryptographic replacement or migration",
    "ACTIVE impact is bound to claim decision-content digest — mutations invalidate",
  ];

  const invDigest = inventoryDigest(input.inventory);
  const digestGate = digestCanonical(assessedDigests);
  const runSeed =
    input.seed ??
    `${claimIds.join(",")}:${invDigest}:${input.inventory.length}:${digestGate.slice(0, 16)}`;
  const runId = newSrmId("impactRun", { seed: runSeed });
  const outcomesSummary = emptySummary();
  const records: AssetImpactRecord[] = [];
  const sourceIds = new Set<string>();

  // Sort inventory for deterministic traversal
  const inventory = [...input.inventory].sort((a, b) =>
    a.assetId.localeCompare(b.assetId),
  );

  for (const claimId of claimIds) {
    const claim = store.get().claims[claimId]!;
    sourceIds.add(claim.sourceId);
    const source = store.get().sources[claim.sourceId];

    const { supporting } = (() => {
      const links = Object.values(store.get().evidenceLinks).filter(
        (l) => l.toClaimId === claimId && l.active,
      );
      return {
        supporting: links.filter(
          (l) => l.kind === "SUPPORTS" || l.kind === "REPRODUCES",
        ),
      };
    })();
    const supportingEvidenceTrust = supporting.map(
      (l) =>
        store.get().evidence[l.fromEvidenceId]?.trustClass ??
        ("UNTRUSTED" as TrustClass),
    );

    let appResult: EvaluateApplicabilityResult;
    try {
      appResult = evaluateApplicability(store, {
        claimId,
        targets: inventory,
        attackModelId: claim.attackModelId,
      });
    } catch (err) {
      warnings.push(
        `Applicability evaluation failed for ${claimId}: ${err instanceof Error ? err.message : String(err)}`,
      );
      continue;
    }

    for (const det of appResult.determinations) {
      const asset = inventory.find((a) => a.assetId === det.assetId)!;
      const psId = det.parameterSetId.startsWith("unresolved:")
        ? undefined
        : det.parameterSetId;

      let structureBlocks = false;
      let consistencyOutcome: string | undefined;
      if (psId && store.get().parameterSets[psId]) {
        const fa = analyzeMathematicalFoundation(store, {
          subjectKind: "parameterSet",
          subjectId: psId,
        });
        structureBlocks = fa.blocksTrustedConclusions;
        consistencyOutcome = fa.consistencyOutcome;
      }

      const mapped = mapToImpactOutcome({
        verdict: det.verdict,
        sourceTrust: source?.trustClass ?? "UNTRUSTED",
        supportingEvidenceTrust,
        structureBlocksTrusted: structureBlocks,
        consistencyOutcome,
      });

      const explanation = buildExplanation(store, {
        claimId,
        asset,
        matchQuality: det.matchQuality,
        parameterSetId: psId,
        verdict: det.verdict,
        applicabilityRationale: det.rationale,
        outcome: mapped.outcome,
        outcomeNotes: mapped.notes,
      });

      const claimDigest = assessedDigests[claimId]!;
      const claimVer = assessedVersions[claimId]!;
      const baseSeed = `${runId}:${claimId}:${asset.assetId}:${mapped.outcome}:${claimDigest.slice(0, 16)}`;
      let recId = newSrmId("impactRecord", { seed: baseSeed });
      const prior = store.get().impactRecords[recId];
      let version = 1;
      // Never reactivate INVALIDATED / SUPERSEDED historical rows
      if (prior && prior.lifecycle !== "ACTIVE") {
        version = prior.version + 1;
        recId = newSrmId("impactRecord", {
          seed: `${baseSeed}:reassess:v${version}`,
        });
      } else if (prior && prior.lifecycle === "ACTIVE") {
        version = prior.version;
      }

      const record: AssetImpactRecord = {
        id: recId,
        version,
        assessmentRunId: runId,
        assetId: asset.assetId,
        assetLabel: asset.assetLabel,
        inventoryProvenance: asset.inventoryProvenance,
        claimId,
        claimContentDigest: claimDigest,
        claimContentVersion: claimVer,
        applicabilityDeterminationId: det.id,
        outcome: mapped.outcome,
        explanation,
        lifecycle: "ACTIVE",
        createdAt: new Date().toISOString(),
      };
      records.push(record);
      outcomesSummary[mapped.outcome] += 1;
    }
  }

  // Mid-assessment / pre-persist digest gate
  for (const id of claimIds) {
    const live = claimDecisionContentDigest(store.get().claims[id]!);
    if (live !== assessedDigests[id]) {
      throw new CriDomainError(
        "LIFECYCLE_VIOLATION",
        `Claim ${id} decision content changed during assessment — refusing to activate impact (assessed=${assessedDigests[id]!.slice(0, 12)} live=${live.slice(0, 12)})`,
      );
    }
  }

  // Refuse to let an older digest assessment overwrite a newer ACTIVE binding
  for (const id of claimIds) {
    const liveVer = store.get().claims[id]!.contentVersion ?? 1;
    if (liveVer > assessedVersions[id]!) {
      throw new CriDomainError(
        "LIFECYCLE_VIOLATION",
        `Claim ${id} contentVersion advanced during assessment (${assessedVersions[id]}→${liveVer}) — refusing stale activation`,
      );
    }
  }

  const durationMs = Date.now() - t0;
  const fingerprint = createHash("sha256")
    .update(
      digestCanonical({
        claimIds,
        claimDigests: assessedDigests,
        inventory: invDigest,
        outcomes: records.map((r) => ({
          assetId: r.assetId,
          claimId: r.claimId,
          outcome: r.outcome,
          matchQuality: r.explanation.matchQuality,
          claimContentDigest: r.claimContentDigest,
        })),
      }),
    )
    .digest("hex");

  const run: ImpactAssessmentRun = {
    id: runId,
    version: 1,
    sourceIds: [...sourceIds].sort(),
    claimIds: [...claimIds],
    claimContentDigests: { ...assessedDigests },
    claimContentVersions: { ...assessedVersions },
    inventoryAssetIds: inventory.map((a) => a.assetId),
    inventoryDigest: invDigest,
    inventorySize: inventory.length,
    outcomesSummary,
    impactRecordIds: records.map((r) => r.id),
    limitations,
    warnings,
    deterministicFingerprint: fingerprint,
    createdAt: new Date().toISOString(),
    durationMs,
    lifecycle: "ACTIVE",
  };

  store.mutate((s) => {
    // Final digest check inside the write transaction
    for (const id of claimIds) {
      const live = claimDecisionContentDigest(s.claims[id]!);
      if (live !== assessedDigests[id]) {
        throw new CriDomainError(
          "LIFECYCLE_VIOLATION",
          `Claim ${id} mutated before persist — aborting impact activation`,
        );
      }
    }
    // Supersede prior ACTIVE runs that overlap these claims (new assessment wins)
    for (const prior of Object.values(s.impactRuns)) {
      if (prior.lifecycle !== "ACTIVE") continue;
      if (prior.id === run.id) continue;
      if (prior.claimIds.some((cid) => claimIds.includes(cid))) {
        // Do not let an older digest run remain authoritative alongside newer
        const priorDigests = prior.claimContentDigests ?? {};
        const isOlder = claimIds.some((cid) => {
          const pv = prior.claimContentVersions?.[cid] ?? 0;
          return pv < assessedVersions[cid]!;
        });
        const sameOrMissing = claimIds.every((cid) => {
          if (!priorDigests[cid]) return true;
          return priorDigests[cid] === assessedDigests[cid];
        });
        if (isOlder || sameOrMissing) {
          prior.lifecycle = "SUPERSEDED";
        } else {
          // Incoming is stale relative to an already-active newer run
          throw new CriDomainError(
            "LIFECYCLE_VIOLATION",
            `Refusing to activate impact run against superseded claim content — newer ACTIVE run ${prior.id} exists`,
          );
        }
      }
    }
    // Invalidate prior ACTIVE records for these claims (reassessment replaces)
    for (const rec of Object.values(s.impactRecords)) {
      if (rec.lifecycle !== "ACTIVE") continue;
      if (!claimIds.includes(rec.claimId)) continue;
      if (records.some((r) => r.id === rec.id)) continue;
      rec.lifecycle = "INVALIDATED";
      rec.invalidatedAt = run.createdAt;
      rec.invalidationReason =
        "Superseded by new impact assessment for claim — historical row retained";
    }

    s.impactRuns[run.id] = run;
    for (const r of records) {
      const existing = s.impactRecords[r.id];
      if (existing && existing.lifecycle === "INVALIDATED") {
        // Never revive — allocate was already handled; belt-and-suspenders
        throw new CriDomainError(
          "LIFECYCLE_VIOLATION",
          `Refusing to reactivate INVALIDATED impact record ${r.id}`,
        );
      }
      s.impactRecords[r.id] = r;
    }
    store.appendHistory(s, {
      at: run.createdAt,
      kind: "IMPACT_ASSESSED",
      summary: `Research→asset impact run ${run.id} over ${run.inventorySize} assets / ${run.claimIds.length} claims`,
      refs: {
        impactRunId: run.id,
        fingerprint: run.deterministicFingerprint.slice(0, 16),
        claimDigestGate: digestGate.slice(0, 16),
      },
    });
  });

  return { run, records, limitations, warnings, durationMs };
}

/**
 * Explicit reassessment after claim correction (ENG-12).
 * Consumes current claim digests and evidence-integrity state.
 * Failed gates cannot restore CONFIRMED_APPLICABILITY from history.
 */
export function reassessResearchToAssetImpact(
  store: CriResearchStore,
  input: ResearchToAssetImpactInput & { requireCurrentDigests?: boolean },
): ResearchToAssetImpactResult {
  reconcileStaleImpactAgainstClaims(store);
  const snap = store.get();
  const claimIds =
    input.claimIds ??
    Object.values(snap.claims)
      .filter((c) => c.lifecycle === "ACTIVE")
      .map((c) => c.id);
  for (const id of claimIds) {
    const c = snap.claims[id];
    if (!c || c.lifecycle !== "ACTIVE") {
      throw new CriDomainError("NOT_FOUND", `ACTIVE claim ${id}`);
    }
    ensureClaimContentDigest(c);
  }
  const result = analyzeResearchToAssetImpact(store, {
    ...input,
    claimIds,
    seed:
      input.seed ??
      `reassess:${claimIds.join(",")}:${Date.now()}`,
  });
  // Incomplete/failed path: if any claim lacks eligible evidence, CONFIRMED must not appear
  // from historical revival — analyzeResearchToAssetImpact already recomputes fresh.
  return result;
}
