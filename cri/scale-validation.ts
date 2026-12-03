/**
 * SCALE-VALIDATION product slice — representative workload tiers for
 * operational reconcile/impact authority under growing cardinality.
 *
 * Authorization: explicit per-track APPROVED (Request A) + ENG-ORCH-01 grant.
 * Distinct from BENCH-03 synthetic benchmark workloads (`docs/bench-auth/`).
 * Does **not** claim production SLA, enterprise scale, or CONTINUOUS_INGESTION_READY.
 */
import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { CriDomainError } from "./errors";
import { newSrmId } from "./ids";
import { ingestResearchSource } from "./ingest";
import {
  inspectReconciliationStatus,
  runOperationalReconciliation,
} from "./operational-reconciliation";
import {
  requireReconcileOperator,
  type CriAuthContext,
} from "./operator-auth";
import {
  SCALE_VALIDATION_AUTHORIZED_FORBIDDEN,
} from "./ingest-scale-authorization-gate";
import { createCriStore } from "./pipeline";
import type { CriResearchStore } from "./store";

export const SCALE_VALIDATION_ENGINEERING_SLICE =
  "SCALE-VALIDATION-PRODUCT" as const;

export const SCALE_VALIDATION_PRODUCT_STATUS =
  "SCALE_VALIDATION_PRODUCT_SLICE_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW" as const;

export const SCALE_VALIDATION_NON_CLAIMS = [
  "not_production_scale_established",
  "not_enterprise_ready",
  "not_sla_certified",
  "not_bench_03_workload",
  "not_phase_3_authorized",
  "not_continuous_ingestion_ready",
  "not_org_accepted_risk",
  "not_self_approved",
] as const;

export const SCALE_VALIDATION_EVIDENCE_PATH =
  "docs/evidence/cri/scale-validation-product.json" as const;

export const SCALE_VALIDATION_PACK_DOCUMENTS = [
  "docs/ops-scale/README.md",
  "docs/ops-scale/workload-tiers.md",
  "docs/ops-scale/report-schema.md",
  "docs/ops-scale/authorization-status.md",
  "docs/ops-scale/authorization-status.json",
] as const;

export type ScaleTierId = "T0-smoke" | "T1-small" | "T2-medium";

export type ScaleTierOutcome = "PASS" | "FAIL" | "NE";

export interface ScaleWorkloadTierSpec {
  id: ScaleTierId;
  description: string;
  sourceCount: number;
  /** Soft wall-clock budget (ms) for ingest+reconcile; exceed → FAIL. */
  maxWallClockMs: number;
}

export const SCALE_WORKLOAD_TIERS: readonly ScaleWorkloadTierSpec[] = [
  {
    id: "T0-smoke",
    description: "Minimal local smoke — 1 source, reconcile once",
    sourceCount: 1,
    maxWallClockMs: 5_000,
  },
  {
    id: "T1-small",
    description: "Small cardinality — 8 sources, reconcile once",
    sourceCount: 8,
    maxWallClockMs: 15_000,
  },
  {
    id: "T2-medium",
    description: "Medium cardinality — 32 sources, reconcile once",
    sourceCount: 32,
    maxWallClockMs: 45_000,
  },
] as const;

export interface ScaleTierMetrics {
  sourcesIngested: number;
  sourcesCreated: number;
  reconcileStatus: string;
  wallClockMs: number;
  authoritativeCurrent: boolean;
}

export interface ScaleTierResult {
  tierId: ScaleTierId;
  outcome: ScaleTierOutcome;
  metrics?: ScaleTierMetrics;
  neReason?: string;
  failReason?: string;
  runId: string;
}

export interface ScaleValidationReport {
  reportId: string;
  status: typeof SCALE_VALIDATION_PRODUCT_STATUS;
  baselineProductPin: string;
  tiers: ScaleTierResult[];
  overallOutcome: ScaleTierOutcome;
  nonClaims: typeof SCALE_VALIDATION_NON_CLAIMS;
  /** Always null — production scale is never claimed here. */
  productionScaleClaim: null;
  distinctFromBench03: true;
}

export interface RunScaleValidationInput {
  auth: CriAuthContext;
  /** Which tiers to run; default all. */
  tierIds?: ScaleTierId[];
  /** Repo root for artifact paths (fixtures written under tmp). */
  repoRoot: string;
  /** Optional override store factory root; default mkdtemp under os.tmpdir. */
  workRoot?: string;
  /** Soft-skip tiers that exceed host capacity → NE instead of FAIL. */
  allowNeOnInfraError?: boolean;
  seed?: string;
  productBaselinePin?: string;
}

function resolveTiers(ids?: ScaleTierId[]): ScaleWorkloadTierSpec[] {
  if (!ids || ids.length === 0) return [...SCALE_WORKLOAD_TIERS];
  return ids.map((id) => {
    const spec = SCALE_WORKLOAD_TIERS.find((t) => t.id === id);
    if (!spec) {
      throw new CriDomainError("INVALID_ARGUMENT", `unknown scale tier: ${id}`);
    }
    return spec;
  });
}

function writeFixture(
  workRoot: string,
  repoRoot: string,
  name: string,
  body: unknown,
): string {
  const dir = path.join(workRoot, "scale-fixtures");
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const abs = path.join(dir, `${name}.json`);
  // Exclusive create (`wx` ⇒ O_EXCL) + 0o600. Not O_NOFOLLOW — fixtures are under a
  // private mkdtemp workRoot (or .cri-store); no cross-platform no-follow claim here.
  writeFileSync(abs, JSON.stringify(body, null, 2), {
    flag: "wx",
    mode: 0o600,
  });
  // Prefer path relative to repoRoot when under repo; else copy into repo work area.
  const rel = path.relative(repoRoot, abs);
  if (!rel.startsWith("..") && !path.isAbsolute(rel)) {
    return rel;
  }
  const repoRelDir = path.join(repoRoot, ".cri-store", "scale-validation-fixtures");
  mkdirSync(repoRelDir, { recursive: true, mode: 0o700 });
  const repoAbs = path.join(repoRelDir, `${name}.json`);
  writeFileSync(repoAbs, JSON.stringify(body, null, 2), {
    flag: "wx",
    mode: 0o600,
  });
  return path.join(".cri-store", "scale-validation-fixtures", `${name}.json`);
}

function runOneTier(
  store: CriResearchStore,
  repoRoot: string,
  workRoot: string,
  spec: ScaleWorkloadTierSpec,
  auth: CriAuthContext,
  seedBase: string,
): ScaleTierResult {
  const runId = newSrmId("scaleTier", { seed: `${seedBase}:${spec.id}` });
  const started = Date.now();
  let created = 0;
  try {
    for (let i = 0; i < spec.sourceCount; i++) {
      const art = writeFixture(workRoot, repoRoot, `${spec.id}-${i}`, {
        tier: spec.id,
        i,
        seed: seedBase,
      });
      const result = ingestResearchSource(store, repoRoot, {
        artifactPath: art,
        title: `${spec.id}-source-${i}`,
        publishedAt: "2024-01-01",
        seed: `${seedBase}:${spec.id}:${i}`,
      });
      if (result.created) created += 1;
    }
    const recon = runOperationalReconciliation(store, {
      auth,
      seed: `${seedBase}:${spec.id}:reconcile`,
    });
    const wallClockMs = Date.now() - started;
    const status = inspectReconciliationStatus(store);
    const metrics: ScaleTierMetrics = {
      sourcesIngested: spec.sourceCount,
      sourcesCreated: created,
      reconcileStatus: recon.run.status,
      wallClockMs,
      authoritativeCurrent: status.authoritativeCurrent,
    };
    if (recon.run.status !== "COMPLETED" || recon.run.incomplete) {
      return {
        tierId: spec.id,
        outcome: "FAIL",
        metrics,
        failReason: `reconcile status=${recon.run.status} incomplete=${recon.run.incomplete}`,
        runId,
      };
    }
    if (wallClockMs > spec.maxWallClockMs) {
      return {
        tierId: spec.id,
        outcome: "FAIL",
        metrics,
        failReason: `wallClockMs=${wallClockMs} exceeds budget ${spec.maxWallClockMs}`,
        runId,
      };
    }
    return { tierId: spec.id, outcome: "PASS", metrics, runId };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return {
      tierId: spec.id,
      outcome: "FAIL",
      failReason: msg,
      runId,
    };
  }
}

/**
 * Run product scale-validation tiers against a fresh local store.
 * Outcomes: PASS / FAIL / NE (not established — infra cannot run tier).
 */
export function runScaleValidation(
  input: RunScaleValidationInput,
): ScaleValidationReport {
  requireReconcileOperator(input.auth);
  const tiers = resolveTiers(input.tierIds);
  const reportId = newSrmId("scaleReport", {
    seed: input.seed ?? `scale:${Date.now()}`,
  });
  // Private temp workdir (CodeQL js/insecure-temporary-file) — mkdtempSync,
  // not a predictable path.join(tmpdir(), …) name.
  const workRoot =
    input.workRoot ?? mkdtempSync(path.join(tmpdir(), "cri-scale-"));
  mkdirSync(workRoot, { recursive: true, mode: 0o700 });

  const results: ScaleTierResult[] = [];
  for (const spec of tiers) {
    let store: CriResearchStore;
    try {
      store = createCriStore(path.join(workRoot, spec.id), {
        seedCatalog: true,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (input.allowNeOnInfraError !== false) {
        results.push({
          tierId: spec.id,
          outcome: "NE",
          neReason: `store create failed: ${msg}`,
          runId: newSrmId("scaleTier", { seed: `${reportId}:${spec.id}:ne` }),
        });
        continue;
      }
      throw err;
    }
    results.push(
      runOneTier(
        store,
        input.repoRoot,
        workRoot,
        spec,
        input.auth,
        input.seed ?? reportId,
      ),
    );
  }

  const overallOutcome: ScaleTierOutcome = results.some((r) => r.outcome === "FAIL")
    ? "FAIL"
    : results.every((r) => r.outcome === "NE")
      ? "NE"
      : results.every((r) => r.outcome === "PASS" || r.outcome === "NE")
        ? results.some((r) => r.outcome === "PASS")
          ? "PASS"
          : "NE"
        : "FAIL";

  return {
    reportId,
    status: SCALE_VALIDATION_PRODUCT_STATUS,
    baselineProductPin:
      input.productBaselinePin ??
      "944612e66ba69ae9fc86ec8150266f7699b35a7b",
    tiers: results,
    overallOutcome,
    nonClaims: SCALE_VALIDATION_NON_CLAIMS,
    productionScaleClaim: null,
    distinctFromBench03: true,
  };
}

export interface ScaleValidationProductEvidence {
  engineeringSlice: typeof SCALE_VALIDATION_ENGINEERING_SLICE;
  productStatus: typeof SCALE_VALIDATION_PRODUCT_STATUS;
  trackState: "IMPLEMENTATION_AUTHORIZED";
  productionScaleClaim: null;
  forbiddenAuthorizedToken: typeof SCALE_VALIDATION_AUTHORIZED_FORBIDDEN;
  nonClaims: typeof SCALE_VALIDATION_NON_CLAIMS;
  packDocuments: string[];
  evidencePath: typeof SCALE_VALIDATION_EVIDENCE_PATH;
  tiers: ScaleTierId[];
  distinctFromBench03: true;
}

export function buildScaleValidationProductEvidence(): ScaleValidationProductEvidence {
  return {
    engineeringSlice: SCALE_VALIDATION_ENGINEERING_SLICE,
    productStatus: SCALE_VALIDATION_PRODUCT_STATUS,
    trackState: "IMPLEMENTATION_AUTHORIZED",
    productionScaleClaim: null,
    forbiddenAuthorizedToken: SCALE_VALIDATION_AUTHORIZED_FORBIDDEN,
    nonClaims: SCALE_VALIDATION_NON_CLAIMS,
    packDocuments: [...SCALE_VALIDATION_PACK_DOCUMENTS],
    evidencePath: SCALE_VALIDATION_EVIDENCE_PATH,
    tiers: SCALE_WORKLOAD_TIERS.map((t) => t.id),
    distinctFromBench03: true,
  };
}

export function scaleValidationProductDigest(
  evidence: ScaleValidationProductEvidence = buildScaleValidationProductEvidence(),
): string {
  return createHash("sha256")
    .update(JSON.stringify(evidence), "utf8")
    .digest("hex");
}

export function assertScaleValidationEvidenceConsistent(repoRoot: string): {
  digest: string;
} & ScaleValidationProductEvidence {
  const expected = buildScaleValidationProductEvidence();
  const expectedDigest = scaleValidationProductDigest(expected);
  const full = path.join(repoRoot, SCALE_VALIDATION_EVIDENCE_PATH);
  const onDisk = JSON.parse(
    readFileSync(full, "utf8"),
  ) as ScaleValidationProductEvidence & { digest: string };
  const { digest: _d, ...fields } = onDisk;
  if (JSON.stringify(fields) !== JSON.stringify(expected)) {
    throw new Error("scale-validation product evidence fields mismatch");
  }
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `scale-validation evidence digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  if (!existsSync(path.join(repoRoot, "docs/ops-scale"))) {
    throw new Error(
      "docs/ops-scale execution tree missing while IMPLEMENTATION_AUTHORIZED",
    );
  }
  return onDisk;
}
