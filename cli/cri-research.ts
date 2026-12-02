/**
 * CRI research-intelligence CLI handlers.
 * Reproducible interface for CRI-ENGINEERING-01/02 vertical slice.
 */
import path from "node:path";
import { readFileSync } from "node:fs";
import {
  CriDomainError,
  CriResearchStore,
  analyzeAttackComplexity,
  analyzeCryptographicAgility,
  analyzeCryptographicDiversity,
  analyzeHybridAssurance,
  analyzeMathematicalFoundation,
  analyzeResearchToAssetImpact,
  ensureDiversityCatalogExtensions,
  correctClaimContent,
  correctParameterStructureBinding,
  createCriStore,
  evaluateApplicability,
  extractClaims,
  ingestResearchSource,
  loadImpactInventoryFixture,
  reassessResearchToAssetImpact,
  reconcileStaleImpactAgainstClaims,
  runCirgAnthropicEndToEnd,
  runModuleLweEndToEnd,
  runResearchIntelligencePipeline,
  runResearchToAssetImpactDemo,
  seedStandardCatalog,
  CATALOG_SEEDS,
  CIRG_SOURCE_URI,
  verifySourceIntegrity,
  AUTHORIZE_RESEARCH_MUTATION,
  attemptRewriteReconciliationHistory,
  exportReconciliationReport,
  getReconciliationRun,
  inspectReconciliationStatus,
  listAwaitingReassessment,
  listStaleOrUnknownImpacts,
  refuseReplayReconciliationRun,
  runOperationalReconciliation,
  CRI_OPS_STATUS,
  buildOpsMonitorReport,
  evaluateCadenceCompliance,
  recordNoMutationCadenceAck,
  OPS_HARDEN_STATUS,
  type AssetMatchInput,
  type CriAuthContext,
  type CriOperatorRole,
} from "../cri";

function parseAuth(args: string[]): CriAuthContext {
  const role = (argValue(args, "--role") || "unauthenticated") as CriOperatorRole;
  return {
    role,
    actorId: argValue(args, "--actor") || process.env.USER || "cli",
    authorize: argValue(args, "--authorize"),
  };
}

function argValue(args: string[], name: string): string | undefined {
  const idx = args.indexOf(name);
  if (idx === -1) return undefined;
  return args[idx + 1];
}

function errPayload(err: unknown): Record<string, unknown> {
  if (err instanceof CriDomainError) {
    return {
      ok: false,
      error: { code: err.code, message: err.message, details: err.details },
    };
  }
  return {
    ok: false,
    error: {
      code: "INVALID_ARGUMENT",
      message: err instanceof Error ? err.message : String(err),
    },
  };
}

/**
 * Dispatch `pqc-migrate cri …` commands.
 */
export async function dispatchCriCommand(
  args: string[],
): Promise<Record<string, unknown>> {
  // args[0] === "cri"
  const action = args[1];
  try {
    if (action === "help" || !action) {
      return {
        ok: true,
        commands: [
          "cri cirg [--store <dir>] [--repo <dir>]   # CIRG Nov 30 Anthropic assessment e2e",
          "cri demo [--store <dir>] [--repo <dir>]   # Module-LWE subset demo",
          "cri impact [--store <dir>] [--repo <dir>] [--inventory <path>] [--seed <s>] [--no-elevate]  # research→asset impact (ENG-10)",
          "cri correct-claim --store <dir> --claim <id> --rationale <text> --role research_reviewer --authorize YES_RESEARCH_MUTATION (--presentation-title <t>|--parameter-set <id>[,id...]|--dimensions-json <path>)",
          "cri reassess-impact --store <dir> --inventory <path> [--claim <id>] [--seed <s>]",
          "cri reconcile-impact --store <dir> --role reconcile_operator|research_reviewer [--actor <id>] [--claim <id>] [--asset <id>] [--seed <s>]",
          "cri reconcile-status --store <dir>",
          "cri reconcile-stale --store <dir>",
          "cri reconcile-show --store <dir> --run <id>",
          "cri reconcile-awaiting --store <dir>",
          "cri reconcile-report --store <dir> --run <id>",
          "cri ops-monitor --store <dir> [--floor-ms <n>] [--ack-at <iso>]",
          "cri cadence-status --store <dir> [--floor-ms <n>] [--ack-at <iso>]",
          "cri cadence-ack --store <dir> --role reconcile_operator|research_reviewer [--actor <id>] [--note <text>]",
          "cri foundation --store <dir> (--parameter-set <id>|--family <id>|--claim <id>) [--claimed-family <hint>]",
          "cri diversity [--store <dir>] [--with-hash-alt] [--persist]  # CRI-03 concentration / shared-assumption analysis",
          "cri hybrid [--store <dir>] [--persist]  # CRI-04 hybrid classical+PQ composition / combiner risk",
          "cri agility [--store <dir>] [--persist]  # CRI-05 cryptographic agility / swap readiness + path friction",
          "cri complexity --store <dir> --claim <id>",
          "cri correct-structure --store <dir> --parameter-set <id> --algebraic-structure <id|null> --rationale <text>",
          "cri catalog --store <dir>",
          "cri ingest --store <dir> --artifact <path> --title <t> [--published-at <iso>] [--publisher <p>]",
          "cri verify --store <dir> --source <id>",
          "cri status --store <dir>",
          "cri pipeline --store <dir>",
        ],
        notes: [
          "Does not perform production network scanning",
          "Does not declare vulnerabilities from unverified research",
          "CIRG fixture = what CIRG reports, not independent math verification",
          "Foundation/complexity analysis is taxonomy + evidence structuring — not math validation",
          "CRI-03 diversity: different algorithm names ≠ mathematical independence",
          "CRI-04 hybrid: hybrid labeling ≠ hybrid security assurance (composition risk)",
          "CRI-05 agility: agile labeling ≠ cryptographic agility complete (swap/path friction)",
          "Impact POTENTIAL_APPLICABILITY ≠ confirmed vulnerability",
          "Unreconciled impacts are never presented as authoritative-current (ENG-15)",
          "OPS-HARDEN: cadence monitor is operator-invoked — not a continuous ingest daemon",
          "A1 custody ADVANCED_NOT_COMPLETE; CRI-00 EXTERNAL_HOLD retained",
        ],
      };
    }

    if (action === "diversity") {
      const repoRoot = path.resolve(argValue(args, "--repo") || process.cwd());
      const storeRoot =
        argValue(args, "--store") ||
        path.join(repoRoot, ".cri-store", "diversity");
      const store = createCriStore(storeRoot);
      if (args.includes("--with-hash-alt")) {
        ensureDiversityCatalogExtensions(store);
      }
      const analysis = analyzeCryptographicDiversity(store, {
        persist: args.includes("--persist"),
        seed: argValue(args, "--seed") || "cli-diversity",
      });
      return {
        ok: true,
        command: "cri diversity",
        engineeringSlice: analysis.engineeringSlice,
        capability: analysis.capability,
        analysisId: analysis.id,
        concentrationRisk: analysis.concentrationRisk,
        concentrationReasons: analysis.concentrationReasons,
        independenceFallacyDetected: analysis.independenceFallacyDetected,
        metrics: analysis.metrics,
        foundationConcentrations: analysis.foundationConcentrations,
        sharedAssumptionClusters: analysis.sharedAssumptionClusters.map((c) => ({
          clusterKey: c.clusterKey,
          problemFamilyName: c.problemFamilyName,
          foundationClassCode: c.foundationClassCode,
          algorithmFamilyNames: c.algorithmFamilyNames,
          nameDiversityWithoutMathIndependence:
            c.nameDiversityWithoutMathIndependence,
          explanation: c.explanation,
        })),
        alternativeFamilies: analysis.alternativeFamilies,
        standardizationMaturity: analysis.standardizationMaturity,
        explanations: analysis.explanations,
        gaps: analysis.gaps,
        warnings: analysis.warnings,
        a1CustodyStatus: analysis.a1CustodyStatus,
        a1CryptographicCustodyComplete: analysis.a1CryptographicCustodyComplete,
        nonClaims: analysis.nonClaims,
        graphSummary: {
          nodeCount: analysis.graph.nodes.length,
          edgeCount: analysis.graph.edges.length,
        },
        storeRoot,
      };
    }

    if (action === "hybrid") {
      const repoRoot = path.resolve(argValue(args, "--repo") || process.cwd());
      const storeRoot =
        argValue(args, "--store") ||
        path.join(repoRoot, ".cri-store", "hybrid");
      const store = createCriStore(storeRoot);
      const analysis = analyzeHybridAssurance(store, {
        persist: args.includes("--persist"),
        seed: argValue(args, "--seed") || "cli-hybrid",
      });
      return {
        ok: true,
        command: "cri hybrid",
        engineeringSlice: analysis.engineeringSlice,
        capability: analysis.capability,
        analysisId: analysis.id,
        hybridFallacyDetected: analysis.hybridFallacyDetected,
        independenceFallacyPreservedFromCri03:
          analysis.independenceFallacyPreservedFromCri03,
        reachedAssuranceCeiling: analysis.reachedAssuranceCeiling,
        metrics: analysis.metrics,
        constructions: analysis.constructions.map((c) => ({
          constructionId: c.constructionId,
          name: c.name,
          combiner: c.combiner,
          compositionRisk: c.compositionRisk,
          compositionReasons: c.compositionReasons,
          crossFoundationClassicalPq: c.crossFoundationClassicalPq,
          independenceFallacyAmongPq: c.independenceFallacyAmongPq,
          hybridFallacySignals: c.hybridFallacySignals,
          claimExceedsReached: c.claimExceedsReached,
          claimedAssuranceLevel: c.claimedAssuranceLevel,
          reachedAssuranceLevels: c.reachedAssuranceLevels,
        })),
        explanations: analysis.explanations,
        gaps: analysis.gaps,
        warnings: analysis.warnings,
        a1CustodyStatus: analysis.a1CustodyStatus,
        a1CryptographicCustodyComplete: analysis.a1CryptographicCustodyComplete,
        nonClaims: analysis.nonClaims,
        storeRoot,
      };
    }

    if (action === "agility") {
      const repoRoot = path.resolve(argValue(args, "--repo") || process.cwd());
      const storeRoot =
        argValue(args, "--store") ||
        path.join(repoRoot, ".cri-store", "agility");
      const store = createCriStore(storeRoot);
      const analysis = analyzeCryptographicAgility(store, {
        persist: args.includes("--persist"),
        seed: argValue(args, "--seed") || "cli-agility",
      });
      return {
        ok: true,
        command: "cri agility",
        engineeringSlice: analysis.engineeringSlice,
        capability: analysis.capability,
        analysisId: analysis.id,
        agilityFallacyDetected: analysis.agilityFallacyDetected,
        independenceFallacyPreservedFromCri03:
          analysis.independenceFallacyPreservedFromCri03,
        hybridLabelingHonestyPreservedFromCri04:
          analysis.hybridLabelingHonestyPreservedFromCri04,
        metrics: analysis.metrics,
        dependencies: analysis.dependencies.map((d) => ({
          dependencyId: d.dependencyId,
          name: d.name,
          currentAlgorithm: d.currentAlgorithm,
          swapReadiness: d.swapReadiness,
          pathFriction: d.pathFriction,
          frictionReasons: d.frictionReasons,
          alternativeCount: d.alternativeCount,
          independenceFallacyAmongAlternatives:
            d.independenceFallacyAmongAlternatives,
          hybridBridge: d.hybridBridge,
          hybridAssuranceFallacyPreservedFromCri04:
            d.hybridAssuranceFallacyPreservedFromCri04,
          agilityFallacySignals: d.agilityFallacySignals,
          claimExceedsEvidence: d.claimExceedsEvidence,
          claimedAgileComplete: d.claimedAgileComplete,
        })),
        usageMappings: analysis.usageMappings,
        explanations: analysis.explanations,
        gaps: analysis.gaps,
        warnings: analysis.warnings,
        a1CustodyStatus: analysis.a1CustodyStatus,
        a1CryptographicCustodyComplete: analysis.a1CryptographicCustodyComplete,
        nonClaims: analysis.nonClaims,
        storeRoot,
      };
    }

    if (action === "impact") {
      const repoRoot = path.resolve(argValue(args, "--repo") || process.cwd());
      const storeRoot =
        argValue(args, "--store") ||
        path.join(repoRoot, ".cri-store", "impact");
      const inventoryPath = argValue(args, "--inventory");
      const seed = argValue(args, "--seed");
      const noElevate = args.includes("--no-elevate");

      // Full demo path when no custom inventory + empty/new store preferred
      if (!inventoryPath) {
        const result = runResearchToAssetImpactDemo({
          storeRoot,
          repoRoot,
          elevateTrust: !noElevate,
          seed,
        });
        return {
          ok: true,
          command: "cri impact",
          status: result.status,
          engineeringSlice: result.engineeringSlice,
          parentAuthorization: result.parentAuthorization,
          schemaVersion: "cri-srm-1.4.0",
          inventoryFixture: result.inventoryFixture,
          inventorySize: result.inventorySize,
          sourceId: result.sourceId,
          claimIds: result.claimIds,
          run: {
            id: result.impact.run.id,
            deterministicFingerprint:
              result.impact.run.deterministicFingerprint,
            outcomesSummary: result.impact.run.outcomesSummary,
            durationMs: result.impact.run.durationMs,
            lifecycle: result.impact.run.lifecycle,
          },
          records: result.impact.records.map((r) => ({
            id: r.id,
            assetId: r.assetId,
            assetLabel: r.assetLabel,
            inventoryProvenance: r.inventoryProvenance,
            claimId: r.claimId,
            outcome: r.outcome,
            matchQuality: r.explanation.matchQuality,
            parameterSetId: r.explanation.parameterSetId,
            attackModelId: r.explanation.attackModelId,
            inclusionReasons: r.explanation.inclusionReasons,
            exclusionReasons: r.explanation.exclusionReasons,
            missingEvidence: r.explanation.missingEvidence,
            contradictoryEvidence: r.explanation.contradictoryEvidence,
            evidenceRequirementsNote: r.explanation.evidenceRequirementsNote,
            underlyingApplicabilityVerdict:
              r.explanation.underlyingApplicabilityVerdict,
          })),
          outcomesByAsset: result.outcomesByAsset,
          performance: result.performance,
          limitations: result.limitations,
          warnings: result.impact.warnings,
          storeRoot: result.storeRoot,
        };
      }

      // Custom inventory against an existing store
      const store = new CriResearchStore(storeRoot);
      let inventory: AssetMatchInput[];
      if (inventoryPath === "fixture") {
        inventory = loadImpactInventoryFixture(repoRoot);
      } else {
        const abs = path.resolve(repoRoot, inventoryPath);
        const raw = JSON.parse(readFileSync(abs, "utf8")) as {
          assets?: AssetMatchInput[];
        };
        if (!raw.assets?.length) {
          throw new CriDomainError(
            "INVALID_ARGUMENT",
            "inventory JSON must contain non-empty assets[]",
          );
        }
        inventory = raw.assets;
      }
      const claimIds = argValue(args, "--claim")
        ? [argValue(args, "--claim")!]
        : undefined;
      const impact = analyzeResearchToAssetImpact(store, {
        claimIds,
        inventory,
        seed,
      });
      return {
        ok: true,
        command: "cri impact",
        status: "CRI_RESEARCH_TO_ASSET_IMPACT_IMPLEMENTED_PENDING_REVIEW",
        engineeringSlice: "CRI-ENGINEERING-10",
        schemaVersion: store.get().schemaVersion,
        run: {
          id: impact.run.id,
          deterministicFingerprint: impact.run.deterministicFingerprint,
          outcomesSummary: impact.run.outcomesSummary,
          durationMs: impact.run.durationMs,
          inventorySize: impact.run.inventorySize,
          lifecycle: impact.run.lifecycle,
        },
        records: impact.records.map((r) => ({
          id: r.id,
          assetId: r.assetId,
          claimId: r.claimId,
          outcome: r.outcome,
          explanation: r.explanation,
          lifecycle: r.lifecycle,
        })),
        limitations: impact.limitations,
        warnings: impact.warnings,
        storeRoot,
      };
    }

    if (action === "cirg") {
      const repoRoot = path.resolve(argValue(args, "--repo") || process.cwd());
      const storeRoot =
        argValue(args, "--store") ||
        path.join(repoRoot, ".cri-store", "cirg");
      const result = runCirgAnthropicEndToEnd({ storeRoot, repoRoot });
      return {
        ok: true,
        command: "cri cirg",
        status: "CRI_FOUNDATION_AND_COMPLEXITY_ANALYSIS_IMPLEMENTED_PENDING_REVIEW",
        engineeringSlice: result.engineeringSlice,
        parentAuthorization: result.parentAuthorization,
        sourceUri: result.sourceUri,
        fixturePath: result.fixturePath,
        pipeline: result.stages,
        foundationAnalyses: result.foundationAnalyses.map((a) => ({
          id: a.id,
          subjectKind: a.subjectKind,
          foundationClassCode: a.foundationClassCode,
          structureClass: a.structureClass,
          discriminations: a.discriminations,
          gaps: a.gaps,
        })),
        complexityAnalyses: result.complexityAnalyses.map((a) => ({
          id: a.id,
          overallEpistemicState: a.overallEpistemicState,
          comparability: a.comparability,
          favorableAssumptions: a.favorableAssumptions,
          conflicts: a.conflicts,
          summary: a.summary,
        })),
        source: {
          id: result.source.id,
          title: result.source.title,
          publisher: result.source.publisher,
          publishedAt: result.source.publishedAt,
          sourceUri: result.source.sourceUri ?? CIRG_SOURCE_URI,
          contentDigest: result.source.contentDigest,
          trustClass: result.source.trustClass,
          evidenceClass: result.source.evidenceClass,
        },
        provenanceVerification: result.integrity,
        claims: result.claims.map((c) => ({
          id: c.id,
          title: c.title,
          summary: c.summary,
          algorithmFamilyId: c.algorithmFamilyId,
          problemFamilyId: c.problemFamilyId,
          parameterSetIds: c.parameterSetIds,
          attackModelId: c.attackModelId,
          dimensions: c.dimensions.map((d) => ({
            code: d.code,
            epistemicState: d.epistemicState,
            assertionKind: d.assertionKind,
            value: d.value,
            assumptions: d.assumptions,
            limitations: d.limitations,
          })),
        })),
        attackAssessments: result.attackAssessments.map((a) => ({
          id: a.id,
          claimId: a.claimId,
          attackModelId: a.attackModelId,
          mathematicalResult: a.mathematicalResult ?? null,
          asymptoticComplexity: a.asymptoticComplexity ?? null,
          classicalResources: a.classicalResources ?? null,
          quantumResources: a.quantumResources ?? null,
          experimentalDemonstration: a.experimentalDemonstration ?? null,
          practicalExploitability: a.practicalExploitability ?? null,
          refusedPromotions: a.refusedPromotions,
        })),
        applicabilityConclusions: result.applicability.map((d) => ({
          id: d.id,
          assetId: d.assetId,
          claimId: d.claimId,
          parameterSetId: d.parameterSetId,
          matchQuality: d.matchQuality,
          verdict: d.verdict,
          why: d.rationale,
          lifecycle: d.lifecycle,
        })),
        limitations: result.limitations,
        storeRoot: result.storeRoot,
      };
    }

    if (action === "demo") {
      const repoRoot = path.resolve(argValue(args, "--repo") || process.cwd());
      const storeRoot =
        argValue(args, "--store") ||
        path.join(repoRoot, ".cri-store", "demo");
      const result = runModuleLweEndToEnd({ storeRoot, repoRoot });
      return {
        ok: true,
        command: "cri demo",
        engineeringSlice: "CRI-ENGINEERING-01",
        source: {
          id: result.source.id,
          title: result.source.title,
          publishedAt: result.source.publishedAt,
          contentDigest: result.source.contentDigest,
          trustClass: result.source.trustClass,
        },
        claims: result.claims.map((c) => ({
          id: c.id,
          title: c.title,
          parameterSetIds: c.parameterSetIds,
          dimensions: c.dimensions.map((d) => ({
            code: d.code,
            epistemicState: d.epistemicState,
            assertionKind: d.assertionKind,
            value: d.value,
          })),
        })),
        attack: result.attack
          ? {
              practicality: result.attack.practicality,
              refusedPromotions: result.attack.refusedPromotions,
              asymptotic: result.attack.complexity?.asymptoticClass,
            }
          : undefined,
        applicability: result.determinations.map((d) => ({
          assetId: d.assetId,
          parameterSetId: d.parameterSetId,
          matchQuality: d.matchQuality,
          verdict: d.verdict,
          lifecycle: d.lifecycle,
          rationale: d.rationale,
        })),
        warnings: result.warnings,
        limitations: result.limitations,
        storeRoot: result.storeRoot,
        catalogSeeds: CATALOG_SEEDS,
      };
    }

    if (action === "correct-claim") {
      const storeRoot = argValue(args, "--store");
      const claimId = argValue(args, "--claim");
      const rationale = argValue(args, "--rationale");
      if (!storeRoot || !claimId || !rationale) {
        throw new CriDomainError(
          "INVALID_ARGUMENT",
          "require --store --claim --rationale",
        );
      }
      const store = new CriResearchStore(storeRoot);
      const presentationTitle = argValue(args, "--presentation-title");
      const presentationSummary = argValue(args, "--presentation-summary");
      const paramSets = argValue(args, "--parameter-set");
      const dimsPath = argValue(args, "--dimensions-json");
      const decision: {
        parameterSetIds?: string[];
        dimensions?: Array<{
          code: "DIM_MATHEMATICAL_RESULT" | "DIM_ASYMPTOTIC" | "DIM_PRACTICAL" | "DIM_CLASSICAL_RESOURCES" | "DIM_QUANTUM_RESOURCES" | "DIM_EXPERIMENTAL";
          epistemicState: "ASSERTED_UNVERIFIED" | "INDEPENDENTLY_SUPPORTED" | "NOT_APPLICABLE" | "UNKNOWN";
          assertionKind?: "SOURCE_ASSERTION" | "INDEPENDENTLY_VERIFIED_FACT";
          value?: string | null;
        }>;
      } = {};
      if (paramSets) decision.parameterSetIds = paramSets.split(",").map((s) => s.trim());
      if (dimsPath) {
        const abs = path.resolve(argValue(args, "--repo") || process.cwd(), dimsPath);
        decision.dimensions = JSON.parse(readFileSync(abs, "utf8"));
      }
      const auth = parseAuth(args);
      const result = correctClaimContent(store, {
        claimId,
        rationale,
        auth,
        presentation:
          presentationTitle !== undefined || presentationSummary !== undefined
            ? {
                title: presentationTitle,
                summary: presentationSummary,
              }
            : undefined,
        decision:
          decision.parameterSetIds || decision.dimensions ? decision : undefined,
      });
      return {
        ok: true,
        command: "cri correct-claim",
        status: CRI_OPS_STATUS,
        authorizeRequired: AUTHORIZE_RESEARCH_MUTATION,
        ...result,
        note: "Decision-relevant edits invalidate dependent ACTIVE impacts; presentation-only edits do not. Requires research_reviewer.",
      };
    }

    if (action === "reassess-impact") {
      const storeRoot = argValue(args, "--store");
      const inventoryPath = argValue(args, "--inventory");
      if (!storeRoot || !inventoryPath) {
        throw new CriDomainError(
          "INVALID_ARGUMENT",
          "require --store --inventory",
        );
      }
      const repoRoot = path.resolve(argValue(args, "--repo") || process.cwd());
      const store = new CriResearchStore(storeRoot);
      let inventory: AssetMatchInput[];
      if (inventoryPath === "fixture") {
        inventory = loadImpactInventoryFixture(repoRoot);
      } else {
        const abs = path.resolve(repoRoot, inventoryPath);
        const raw = JSON.parse(readFileSync(abs, "utf8")) as {
          assets?: AssetMatchInput[];
        };
        inventory = raw.assets ?? [];
      }
      const claim = argValue(args, "--claim");
      const impact = reassessResearchToAssetImpact(store, {
        claimIds: claim ? [claim] : undefined,
        inventory,
        seed: argValue(args, "--seed"),
      });
      return {
        ok: true,
        command: "cri reassess-impact",
        status: "CRI_IMPACT_MUTATION_INVALIDATION_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW",
        run: {
          id: impact.run.id,
          claimContentDigests: impact.run.claimContentDigests,
          outcomesSummary: impact.run.outcomesSummary,
          deterministicFingerprint: impact.run.deterministicFingerprint,
        },
        records: impact.records.map((r) => ({
          id: r.id,
          assetId: r.assetId,
          claimId: r.claimId,
          outcome: r.outcome,
          claimContentDigest: r.claimContentDigest,
          lifecycle: r.lifecycle,
        })),
        limitations: impact.limitations,
      };
    }

    if (action === "reconcile-impact") {
      const storeRoot = argValue(args, "--store");
      if (!storeRoot) {
        throw new CriDomainError("INVALID_ARGUMENT", "missing --store");
      }
      const store = new CriResearchStore(storeRoot);
      const auth = parseAuth(args);
      // Prefer operational reconciliation when a role is supplied; legacy heal remains available via --legacy-heal
      if (args.includes("--legacy-heal")) {
        const invalidated = reconcileStaleImpactAgainstClaims(store);
        return {
          ok: true,
          command: "cri reconcile-impact",
          mode: "legacy-heal",
          invalidatedImpactIds: invalidated,
          count: invalidated.length,
          note: "Legacy heal does not advance freshness watermark; prefer role-authenticated reconcile without --legacy-heal",
        };
      }
      const claim = argValue(args, "--claim");
      const asset = argValue(args, "--asset");
      const result = runOperationalReconciliation(store, {
        auth,
        seed: argValue(args, "--seed"),
        scope: {
          claimIds: claim ? claim.split(",").map((s) => s.trim()) : undefined,
          assetIds: asset ? asset.split(",").map((s) => s.trim()) : undefined,
          inventoryDigest: argValue(args, "--inventory-digest"),
        },
      });
      return {
        ok: true,
        command: "cri reconcile-impact",
        status: result.status,
        run: result.run,
        report: result.report,
        humanSummary: result.report.humanSummary,
        note: "Incomplete/failed runs do not advance freshness; unreconciled ≠ current",
      };
    }

    if (action === "reconcile-status") {
      const storeRoot = argValue(args, "--store");
      if (!storeRoot) {
        throw new CriDomainError("INVALID_ARGUMENT", "missing --store");
      }
      const store = new CriResearchStore(storeRoot);
      const report = inspectReconciliationStatus(store);
      return {
        ok: true,
        command: "cri reconcile-status",
        ...report,
        machineAuthoritativeCurrent: report.authoritativeCurrent,
        humanAuthoritativeCurrent: report.authoritativeCurrent,
      };
    }

    if (action === "ops-monitor") {
      const storeRoot = argValue(args, "--store");
      if (!storeRoot) {
        throw new CriDomainError("INVALID_ARGUMENT", "missing --store");
      }
      const store = new CriResearchStore(storeRoot);
      const floorRaw = argValue(args, "--floor-ms");
      const report = buildOpsMonitorReport(store, {
        floorMs: floorRaw ? Number(floorRaw) : undefined,
        noMutationAckAt: argValue(args, "--ack-at"),
      });
      return {
        ok: true,
        command: "cri ops-monitor",
        status: OPS_HARDEN_STATUS,
        ...report,
        note: "Operator-invoked monitoring beyond ENG-17 cadence docs — not continuous ingest, not scale certification",
      };
    }

    if (action === "cadence-status") {
      const storeRoot = argValue(args, "--store");
      if (!storeRoot) {
        throw new CriDomainError("INVALID_ARGUMENT", "missing --store");
      }
      const store = new CriResearchStore(storeRoot);
      const floorRaw = argValue(args, "--floor-ms");
      const cadence = evaluateCadenceCompliance(store, {
        floorMs: floorRaw ? Number(floorRaw) : undefined,
        noMutationAckAt: argValue(args, "--ack-at"),
      });
      return {
        ok: true,
        command: "cri cadence-status",
        ...cadence,
        note: "Cadence floor evaluator — does not schedule research feeds",
      };
    }

    if (action === "cadence-ack") {
      const storeRoot = argValue(args, "--store");
      if (!storeRoot) {
        throw new CriDomainError("INVALID_ARGUMENT", "missing --store");
      }
      const store = new CriResearchStore(storeRoot);
      const auth = parseAuth(args);
      const ack = recordNoMutationCadenceAck(store, auth, {
        note: argValue(args, "--note"),
        seed: argValue(args, "--seed"),
      });
      const cadence = evaluateCadenceCompliance(store);
      return {
        ok: true,
        command: "cri cadence-ack",
        status: OPS_HARDEN_STATUS,
        ack,
        cadence,
        note: "Ack records ENG-17 daily no-mutation note; does not advance freshness watermarks",
      };
    }

    if (action === "reconcile-stale") {
      const storeRoot = argValue(args, "--store");
      if (!storeRoot) {
        throw new CriDomainError("INVALID_ARGUMENT", "missing --store");
      }
      const store = new CriResearchStore(storeRoot);
      const impacts = listStaleOrUnknownImpacts(store);
      return {
        ok: true,
        command: "cri reconcile-stale",
        status: CRI_OPS_STATUS,
        count: impacts.length,
        impacts,
        note: "Includes KNOWN_STALE, RECONCILIATION_REQUIRED, UNKNOWN, AWAITING_REASSESSMENT — never labeled current",
      };
    }

    if (action === "reconcile-show") {
      const storeRoot = argValue(args, "--store");
      const runId = argValue(args, "--run");
      if (!storeRoot || !runId) {
        throw new CriDomainError("INVALID_ARGUMENT", "require --store --run");
      }
      const store = new CriResearchStore(storeRoot);
      const run = getReconciliationRun(store, runId);
      return { ok: true, command: "cri reconcile-show", run };
    }

    if (action === "reconcile-awaiting") {
      const storeRoot = argValue(args, "--store");
      if (!storeRoot) {
        throw new CriDomainError("INVALID_ARGUMENT", "missing --store");
      }
      const store = new CriResearchStore(storeRoot);
      const impacts = listAwaitingReassessment(store);
      return {
        ok: true,
        command: "cri reconcile-awaiting",
        count: impacts.length,
        impacts,
        note: "Reassessment required before confirmed applicability can return",
      };
    }

    if (action === "reconcile-report") {
      const storeRoot = argValue(args, "--store");
      const runId = argValue(args, "--run");
      if (!storeRoot || !runId) {
        throw new CriDomainError("INVALID_ARGUMENT", "require --store --run");
      }
      const store = new CriResearchStore(storeRoot);
      const report = exportReconciliationReport(store, runId);
      return {
        ...report,
        command: "cri reconcile-report",
      };
    }

    if (action === "reconcile-replay") {
      const storeRoot = argValue(args, "--store");
      const runId = argValue(args, "--run");
      if (!storeRoot || !runId) {
        throw new CriDomainError("INVALID_ARGUMENT", "require --store --run");
      }
      const store = new CriResearchStore(storeRoot);
      refuseReplayReconciliationRun(store, runId, parseAuth(args));
      return { ok: false, command: "cri reconcile-replay" };
    }

    if (action === "reconcile-rewrite-history") {
      const storeRoot = argValue(args, "--store");
      const runId = argValue(args, "--run");
      if (!storeRoot || !runId) {
        throw new CriDomainError("INVALID_ARGUMENT", "require --store --run");
      }
      const store = new CriResearchStore(storeRoot);
      attemptRewriteReconciliationHistory(store, runId, parseAuth(args));
    }

    if (action === "foundation") {
      const storeRoot = argValue(args, "--store");
      if (!storeRoot) {
        throw new CriDomainError("INVALID_ARGUMENT", "missing --store");
      }
      const store = createCriStore(storeRoot, { seedCatalog: true });
      const ps = argValue(args, "--parameter-set");
      const family = argValue(args, "--family");
      const claim = argValue(args, "--claim");
      const hint = argValue(args, "--claimed-family");
      if (!ps && !family && !claim) {
        throw new CriDomainError(
          "INVALID_ARGUMENT",
          "require --parameter-set, --family, or --claim",
        );
      }
      const subjectKind = ps
        ? "parameterSet"
        : family
          ? "algorithmFamily"
          : "claim";
      const subjectId = (ps || family || claim)!;
      const analysis = analyzeMathematicalFoundation(store, {
        subjectKind,
        subjectId,
        claimedProblemFamilyHint: hint,
      });
      return {
        ok: true,
        command: "cri foundation",
        analysis: {
          ...analysis,
          consistencyOutcome: analysis.consistencyOutcome,
          consistencyRationale: analysis.consistencyRationale,
          blocksTrustedConclusions: analysis.blocksTrustedConclusions,
        },
        note: "Taxonomy/mapping only — not independent mathematical validation; contradictory classifications block trusted APPLICABLE",
      };
    }

    if (action === "correct-structure") {
      const storeRoot = argValue(args, "--store");
      const ps = argValue(args, "--parameter-set");
      const asRaw = argValue(args, "--algebraic-structure");
      const rationale = argValue(args, "--rationale");
      if (!storeRoot || !ps || asRaw === undefined || !rationale) {
        throw new CriDomainError(
          "INVALID_ARGUMENT",
          "require --store --parameter-set --algebraic-structure --rationale",
        );
      }
      const store = new CriResearchStore(storeRoot);
      const result = correctParameterStructureBinding(store, {
        parameterSetId: ps,
        algebraicStructureId: asRaw === "null" ? null : asRaw,
        rationale,
      });
      return {
        ok: true,
        command: "cri correct-structure",
        ...result,
        note: "Append-only correction; historical analyses retained",
      };
    }

    if (action === "complexity") {
      const storeRoot = argValue(args, "--store");
      const claimId = argValue(args, "--claim");
      if (!storeRoot || !claimId) {
        throw new CriDomainError(
          "INVALID_ARGUMENT",
          "require --store --claim",
        );
      }
      const store = new CriResearchStore(storeRoot);
      const analysis = analyzeAttackComplexity(store, { claimId });
      const assumptions = analysis.resourceAssumptionIds.map(
        (id) => store.get().resourceAssumptions[id],
      );
      return {
        ok: true,
        command: "cri complexity",
        analysis,
        resourceAssumptions: assumptions,
        uncertainty: {
          overallEpistemicState: analysis.overallEpistemicState,
          comparability: analysis.comparability,
          refusedComparisons: analysis.refusedComparisons,
          resourceAssumptionSummaries: analysis.resourceAssumptionSummaries,
        },
        note: "Does not declare practical exploitability or organizational exposure; incompatible resource assumptions are not ranked",
      };
    }

    if (action === "catalog") {
      const storeRoot = argValue(args, "--store");
      if (!storeRoot) {
        throw new CriDomainError("INVALID_ARGUMENT", "missing --store");
      }
      const store = createCriStore(storeRoot, { seedCatalog: true });
      const s = store.get();
      return {
        ok: true,
        foundations: Object.values(s.foundations).map((f) => ({
          id: f.id,
          name: f.name,
          classCode: f.classCode,
        })),
        algebraicStructures: Object.keys(s.algebraicStructures).length,
        problemFamilies: Object.keys(s.problemFamilies).length,
        algorithmFamilies: Object.keys(s.algorithmFamilies).length,
        parameterSets: Object.values(s.parameterSets).map((p) => ({
          id: p.id,
          publishedName: p.publishedName,
          paramTupleHash: p.paramTupleHash,
          algebraicStructureId: p.algebraicStructureId,
        })),
        attackModels: Object.keys(s.attackModels).length,
      };
    }

    if (action === "ingest") {
      const storeRoot = argValue(args, "--store");
      const artifact = argValue(args, "--artifact");
      const title = argValue(args, "--title");
      if (!storeRoot || !artifact || !title) {
        throw new CriDomainError(
          "INVALID_ARGUMENT",
          "require --store --artifact --title",
        );
      }
      const repoRoot = path.resolve(argValue(args, "--repo") || process.cwd());
      const store = createCriStore(storeRoot);
      const result = ingestResearchSource(store, repoRoot, {
        artifactPath: artifact,
        title,
        publisher: argValue(args, "--publisher"),
        publishedAt: argValue(args, "--published-at"),
        seed: argValue(args, "--seed"),
      });
      return { ok: true, ...result };
    }

    if (action === "verify") {
      const storeRoot = argValue(args, "--store");
      const sourceId = argValue(args, "--source");
      if (!storeRoot || !sourceId) {
        throw new CriDomainError(
          "INVALID_ARGUMENT",
          "require --store --source",
        );
      }
      const store = new CriResearchStore(storeRoot);
      const verification = verifySourceIntegrity(store, sourceId);
      return { ok: verification.ok, verification };
    }

    if (action === "status") {
      const storeRoot = argValue(args, "--store");
      if (!storeRoot) {
        throw new CriDomainError("INVALID_ARGUMENT", "missing --store");
      }
      const store = new CriResearchStore(storeRoot);
      const s = store.get();
      const freshness = inspectReconciliationStatus(store);
      return {
        ok: true,
        schemaVersion: s.schemaVersion,
        engineeringSlice: s.engineeringSlice,
        updatedAt: s.updatedAt,
        status: CRI_OPS_STATUS,
        counts: {
          sources: Object.keys(s.sources).length,
          claims: Object.keys(s.claims).length,
          evidence: Object.keys(s.evidence).length,
          applicability: Object.keys(s.applicability).length,
          impactRuns: Object.keys(s.impactRuns ?? {}).length,
          impactRecords: Object.keys(s.impactRecords ?? {}).length,
          reconciliationRuns: Object.keys(s.reconciliationRuns ?? {}).length,
          corrections: Object.keys(s.corrections).length,
          history: s.history.length,
        },
        freshness: {
          authoritativeCurrent: freshness.authoritativeCurrent,
          humanSummary: freshness.humanSummary,
          counts: freshness.counts,
          lastSuccessfulReconcileAt: freshness.lastSuccessfulReconcileAt,
          lastSuccessfulRunId: freshness.lastSuccessfulRunId,
          lock: freshness.lock,
        },
        activeApplicability: Object.values(s.applicability)
          .filter((d) => d.lifecycle === "ACTIVE")
          .map((d) => ({
            id: d.id,
            verdict: d.verdict,
            matchQuality: d.matchQuality,
            assetId: d.assetId,
          })),
        invalidatedApplicability: Object.values(s.applicability)
          .filter((d) => d.lifecycle === "INVALIDATED")
          .map((d) => ({
            id: d.id,
            reason: d.invalidationReason,
          })),
        activeImpact: Object.values(s.impactRecords ?? {})
          .filter((r) => r.lifecycle === "ACTIVE")
          .map((r) => {
            const f = freshness.impacts.find((i) => i.impactId === r.id);
            return {
              id: r.id,
              assetId: r.assetId,
              outcome: r.outcome,
              claimId: r.claimId,
              freshness: f?.freshness ?? "RECONCILIATION_REQUIRED",
              current: f?.freshness === "RECONCILED",
            };
          }),
        note: freshness.authoritativeCurrent
          ? undefined
          : "activeImpact.current is false unless freshness===RECONCILED; unreconciled results are not demonstrably current",
      };
    }

    if (action === "pipeline") {
      // Thin wrapper: run the Module-LWE demo pipeline with custom store
      const repoRoot = path.resolve(argValue(args, "--repo") || process.cwd());
      const storeRoot =
        argValue(args, "--store") ||
        path.join(repoRoot, ".cri-store", "pipeline");
      const result = runModuleLweEndToEnd({ storeRoot, repoRoot });
      return { ok: true, command: "cri pipeline", result };
    }

    // silence unused import warnings for helpers re-exported for extension
    void seedStandardCatalog;
    void extractClaims;
    void evaluateApplicability;
    void runResearchIntelligencePipeline;

    throw new CriDomainError(
      "INVALID_ARGUMENT",
      `unknown cri action: ${action}`,
    );
  } catch (err) {
    return errPayload(err);
  }
}
