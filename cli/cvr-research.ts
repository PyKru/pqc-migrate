/**
 * Phase 2 CVR research CLI handlers.
 * Commands operate within an explicit case context; never alter production crypto config.
 */
import path from "node:path";
import { CvrCaseService, CvrCaseStore, CvrDomainError } from "../cvr";
import {
  assessClaim,
  assessTechnicalScope,
  extractClaimsFromDisclosure,
  ingestResearchArtifact,
  listResearchSources,
  normalizeClaim,
  runSyntheticResearchDemo,
  verifyDisclosureArtifact,
} from "../cvr/research";

export function cvrStoreFromArgs(args: string[]): {
  store: CvrCaseStore;
  service: CvrCaseService;
  repoRoot: string;
} {
  const storePath =
    argValue(args, "--store") ||
    path.resolve(process.cwd(), ".cvr-store");
  const repoRoot = path.resolve(argValue(args, "--repo") || process.cwd());
  const store = new CvrCaseStore(storePath);
  const service = new CvrCaseService(store);
  return { store, service, repoRoot };
}

function argValue(args: string[], name: string): string | undefined {
  const idx = args.indexOf(name);
  if (idx === -1) return undefined;
  return args[idx + 1];
}

function requireArg(args: string[], name: string): string {
  const v = argValue(args, name);
  if (!v) {
    throw new CvrDomainError("INVALID_ARGUMENT", `missing required ${name}`);
  }
  return v;
}

function errPayload(err: unknown): Record<string, unknown> {
  if (err instanceof CvrDomainError) {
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
 * Dispatch `pqc cvr …` / `pqc-migrate cvr …` research commands.
 * Returns a structured result object (caller prints JSON).
 */
export async function dispatchCvrCommand(
  args: string[],
): Promise<Record<string, unknown>> {
  const sub = args[1]; // research | claims | scope
  const action = args[2];

  try {
    if (sub === "research" && action === "demo") {
      const repoRoot = path.resolve(argValue(args, "--repo") || process.cwd());
      const storeRoot = argValue(args, "--store");
      const demo = runSyntheticResearchDemo({ repoRoot, storeRoot });
      return { ok: true, command: "cvr research demo", demo };
    }

    if (sub === "research" && action === "sources") {
      return {
        ok: true,
        sources: listResearchSources().map((s) => ({
          id: s.id,
          name: s.name,
          category: s.category,
          enabled: s.enabled,
          notes: s.notes,
        })),
      };
    }

    const { store, service, repoRoot } = cvrStoreFromArgs(args);

    if (sub === "research" && action === "ingest") {
      let caseId = argValue(args, "--case");
      const artifact = requireArg(args, "--artifact");
      const sourceId = argValue(args, "--source") || "src-cvr-synthetic";
      if (!caseId) {
        if (!args.includes("--create-case")) {
          throw new CvrDomainError(
            "INVALID_ARGUMENT",
            "missing required --case (or pass --create-case)",
          );
        }
        const created = service.createCase({
          label: argValue(args, "--label") || "cvr-research-case",
          synthetic: true,
          seed: argValue(args, "--case-seed"),
        });
        caseId = created.case.caseId;
      } else if (!store.exists(caseId)) {
        throw new CvrDomainError("CASE_NOT_FOUND", `case not found: ${caseId}`);
      }
      const result = ingestResearchArtifact(
        service,
        store,
        caseId,
        {
          artifactPath: artifact,
          sourceId,
          title: argValue(args, "--title"),
          sourceRevision: argValue(args, "--revision"),
          publishedAt: argValue(args, "--published-at"),
          supersedesDisclosureId: argValue(args, "--supersedes"),
          correctionStatus: argValue(args, "--correction") as
            | "none"
            | "corrected"
            | "retracted"
            | "superseded"
            | undefined,
          seed: argValue(args, "--seed"),
          contentType: argValue(args, "--content-type"),
        },
        { repoRoot },
      );
      return {
        ok: true,
        command: "cvr research ingest",
        caseId,
        created: result.created,
        disclosure: result.disclosure,
        warnings: result.warnings,
        artifactStoredPath: result.artifactStoredPath,
      };
    }

    if (sub === "research" && action === "list") {
      const caseId = requireArg(args, "--case");
      const agg = service.getCase(caseId);
      return {
        ok: true,
        caseId,
        disclosures: Object.values(agg.disclosures).map((d) => ({
          disclosureId: d.disclosureId,
          title: d.title,
          sourceId: d.sourceId,
          authenticityAssessment: d.authenticityAssessment,
          contentDigest: d.contentDigest,
          correctionStatus: d.correctionStatus,
          sourceRevision: d.sourceRevision,
        })),
      };
    }

    if (sub === "research" && action === "show") {
      const caseId = requireArg(args, "--case");
      const disclosureId = requireArg(args, "--disclosure");
      const agg = service.getCase(caseId);
      const d = agg.disclosures[disclosureId];
      if (!d) {
        throw new CvrDomainError(
          "ENTITY_NOT_FOUND",
          `disclosure not in case: ${disclosureId}`,
        );
      }
      const evidence = verifyDisclosureArtifact(store, caseId, disclosureId);
      return { ok: true, disclosure: d, evidenceVerification: evidence };
    }

    if (sub === "claims" && action === "list") {
      const caseId = requireArg(args, "--case");
      const agg = service.getCase(caseId);
      return {
        ok: true,
        caseId,
        claims: Object.values(agg.claims).map((c) => ({
          claimId: c.claimId,
          disclosureId: c.disclosureId,
          primitive: c.primitive,
          parameterSet: c.parameterSet,
          extractionOrigin: c.extractionOrigin,
          outcomeCategory: c.outcomeCategory,
          claimVersion: c.claimVersion,
        })),
      };
    }

    if (sub === "claims" && action === "show") {
      const caseId = requireArg(args, "--case");
      const claimId = requireArg(args, "--claim");
      const agg = service.getCase(caseId);
      const claim = agg.claims[claimId];
      if (!claim) {
        throw new CvrDomainError("ENTITY_NOT_FOUND", `claim not in case: ${claimId}`);
      }
      const normalized = normalizeClaim(service, caseId, claimId);
      return { ok: true, claim, normalized };
    }

    if (sub === "claims" && action === "extract") {
      const caseId = requireArg(args, "--case");
      const disclosureId = requireArg(args, "--disclosure");
      const result = extractClaimsFromDisclosure(service, caseId, disclosureId, {
        refuseHumanReviewedLabel: true,
      });
      return {
        ok: true,
        claims: result.claims,
        warnings: result.warnings,
      };
    }

    if (sub === "claims" && action === "assess") {
      const caseId = requireArg(args, "--case");
      const claimId = requireArg(args, "--claim");
      const result = assessClaim(service, caseId, {
        claimId,
        seed: argValue(args, "--seed"),
        technicalConclusion: argValue(args, "--conclusion"),
        assessmentConfidence: argValue(args, "--confidence") as
          | "high"
          | "medium"
          | "low"
          | "unknown"
          | undefined,
        supersedesAssessmentId: argValue(args, "--supersedes"),
      });
      // Optionally attach technical scope
      let scope = undefined;
      if (!args.includes("--no-scope")) {
        scope = assessTechnicalScope(service, caseId, {
          claimId,
          assessmentId: result.assessment.assessmentId,
          seed: argValue(args, "--scope-seed"),
        }).scope;
      }
      return {
        ok: true,
        assessment: result.assessment,
        warnings: result.normalizedWarnings,
        scope,
        organizationalAlertEmitted: false,
      };
    }

    if (sub === "claims" && action === "verify-evidence") {
      const caseId = requireArg(args, "--case");
      const disclosureId = requireArg(args, "--disclosure");
      const evidence = verifyDisclosureArtifact(store, caseId, disclosureId);
      return {
        ok: evidence.ok,
        verification: evidence,
        /** Negative verification is not a thrown rejection. */
        rejectedInput: false,
      };
    }

    if (sub === "scope" && action === "show") {
      const caseId = requireArg(args, "--case");
      const scopeId = argValue(args, "--scope");
      const claimId = argValue(args, "--claim");
      const agg = service.getCase(caseId);
      if (scopeId) {
        const scope = agg.scopes[scopeId];
        if (!scope) {
          throw new CvrDomainError("ENTITY_NOT_FOUND", `scope not in case: ${scopeId}`);
        }
        return { ok: true, scope };
      }
      const scopes = Object.values(agg.scopes).filter(
        (s) => !claimId || s.claimId === claimId,
      );
      return { ok: true, scopes };
    }

    if (sub === "case" && action === "create") {
      const label = argValue(args, "--label") || "cvr-research-case";
      const agg = service.createCase({
        label,
        synthetic: true,
        seed: argValue(args, "--seed"),
      });
      return { ok: true, case: agg.case };
    }

    return {
      ok: false,
      error: {
        code: "INVALID_ARGUMENT",
        message: `unknown cvr command: cvr ${sub ?? ""} ${action ?? ""}`.trim(),
        usage: [
          "pqc cvr case create [--label <s>] [--seed <s>] --store <dir>",
          "pqc cvr research ingest --case <id> --artifact <path> [--source <id>] --store <dir>",
          "pqc cvr research list --case <id> --store <dir>",
          "pqc cvr research show --case <id> --disclosure <id> --store <dir>",
          "pqc cvr research demo [--store <dir>]",
          "pqc cvr claims list|show|extract|assess|verify-evidence …",
          "pqc cvr scope show --case <id> [--scope <id>|--claim <id>] --store <dir>",
        ],
      },
    };
  } catch (err) {
    return errPayload(err);
  }
}
