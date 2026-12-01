/**
 * CRI research-intelligence CLI handlers.
 * Reproducible interface for CRI-ENGINEERING-01 vertical slice.
 */
import path from "node:path";
import {
  CriDomainError,
  CriResearchStore,
  createCriStore,
  evaluateApplicability,
  extractClaims,
  ingestResearchSource,
  runModuleLweEndToEnd,
  runResearchIntelligencePipeline,
  seedStandardCatalog,
  CATALOG_SEEDS,
  verifySourceIntegrity,
} from "../cri";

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
          "cri demo [--store <dir>] [--repo <dir>]",
          "cri catalog --store <dir>",
          "cri ingest --store <dir> --artifact <path> --title <t> [--published-at <iso>] [--publisher <p>]",
          "cri verify --store <dir> --source <id>",
          "cri status --store <dir>",
          "cri pipeline --store <dir> --artifact <path> … (see demo)",
        ],
        notes: [
          "Does not perform production network scanning",
          "Does not declare vulnerabilities from unverified research",
          "CRI-00 disposition hold unchanged; Phase 3 not authorized",
        ],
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

    if (action === "catalog") {
      const storeRoot = argValue(args, "--store");
      if (!storeRoot) {
        throw new CriDomainError("INVALID_ARGUMENT", "missing --store");
      }
      const store = createCriStore(storeRoot, { seedCatalog: true });
      const s = store.get();
      return {
        ok: true,
        foundations: Object.keys(s.foundations).length,
        problemFamilies: Object.keys(s.problemFamilies).length,
        algorithmFamilies: Object.keys(s.algorithmFamilies).length,
        parameterSets: Object.values(s.parameterSets).map((p) => ({
          id: p.id,
          publishedName: p.publishedName,
          paramTupleHash: p.paramTupleHash,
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
      return { ok: true, ...(verifySourceIntegrity(store, sourceId)) };
    }

    if (action === "status") {
      const storeRoot = argValue(args, "--store");
      if (!storeRoot) {
        throw new CriDomainError("INVALID_ARGUMENT", "missing --store");
      }
      const store = new CriResearchStore(storeRoot);
      const s = store.get();
      return {
        ok: true,
        schemaVersion: s.schemaVersion,
        engineeringSlice: s.engineeringSlice,
        updatedAt: s.updatedAt,
        counts: {
          sources: Object.keys(s.sources).length,
          claims: Object.keys(s.claims).length,
          evidence: Object.keys(s.evidence).length,
          applicability: Object.keys(s.applicability).length,
          corrections: Object.keys(s.corrections).length,
          history: s.history.length,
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
