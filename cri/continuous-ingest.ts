/**
 * CONTINUOUS-INGEST product slice — scheduled/webhook/feed adapters with
 * mandatory reconcile coupling.
 *
 * CRI-OPS-02: persisted cycle run identity + lifecycle; failed/partial cycles
 * never advance freshness watermarks (only COMPLETED reconcile may); never emit
 * CONTINUOUS_INGESTION_READY; unknown/failed ≠ healthy.
 *
 * Authorization: explicit per-track APPROVED (Request B) + ENG-ORCH-01 grant.
 * Does **not** auto-elevate trust. Does **not** authorize Phase 3, BENCH, or
 * scale-validation sibling claims. No distributed bus.
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { CriDomainError } from "./errors";
import { newSrmId } from "./ids";
import { ingestResearchSource } from "./ingest";
import {
  inspectReconciliationStatus,
  runOperationalReconciliation,
} from "./operational-reconciliation";
import {
  actorLabel,
  requireReconcileOperator,
  type CriAuthContext,
} from "./operator-auth";
import {
  CONTINUOUS_INGESTION_READY_FORBIDDEN,
} from "./ingest-scale-authorization-gate";
import type { CriResearchStore } from "./store";
import type {
  ContinuousIngestCycleRun,
  ContinuousIngestCycleStatus,
  IngestSourceInput,
  ReconciliationScope,
} from "./types";

export const CONTINUOUS_INGEST_ENGINEERING_SLICE =
  "CONTINUOUS-INGEST-PRODUCT" as const;

/** Product slice shipped; readiness requires independent review — never invent READY. */
export const CONTINUOUS_INGEST_PRODUCT_STATUS =
  "CONTINUOUS_INGEST_PRODUCT_SLICE_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW" as const;

export const AUTHORIZE_CONTINUOUS_INGEST = "YES_CONTINUOUS_INGEST" as const;

export const CONTINUOUS_INGEST_NON_CLAIMS = [
  "not_continuous_ingestion_ready",
  "not_auto_trust_elevation",
  "not_phase_3_authorized",
  "not_bench_03_04_workloads_authorized",
  "not_cri_03_05_product_authorized",
  "not_enterprise_ready",
  "not_org_accepted_risk",
  "not_self_approved",
] as const;

/** CRI-OPS-02 additive honesty tags (not part of frozen product evidence digest). */
export const CRI_OPS_02_NON_CLAIMS = [
  "not_continuous_ingestion_ready",
  "not_distributed_ingest_bus",
  "not_failed_partial_watermark_advance",
  "not_unknown_equals_healthy",
] as const;

export const CONTINUOUS_INGEST_EVIDENCE_PATH =
  "docs/evidence/cri/continuous-ingest-product.json" as const;

export const CONTINUOUS_INGEST_PACK_DOCUMENTS = [
  "docs/ops-ingest/README.md",
  "docs/ops-ingest/design.md",
  "docs/ops-ingest/runbook.md",
  "docs/ops-ingest/authorization-status.md",
  "docs/ops-ingest/authorization-status.json",
] as const;

export type ContinuousIngestAdapterKind =
  | "scheduled-poll"
  | "webhook-batch"
  | "manual-feed";

export interface ContinuousIngestFeedItem {
  artifactPath: string;
  title: string;
  publisher?: string;
  publishedAt?: string;
  sourceUri?: string;
  evidenceClass?: IngestSourceInput["evidenceClass"];
  contentType?: string;
  seed?: string;
}

export interface ContinuousIngestCycleInput {
  auth: CriAuthContext;
  /** Exact token required — fail closed if missing/wrong. */
  authorizeContinuousIngest: typeof AUTHORIZE_CONTINUOUS_INGEST;
  adapter: ContinuousIngestAdapterKind;
  feedItems: ContinuousIngestFeedItem[];
  /** Default true — cycle fails closed unless reconcile completes. */
  requireReconcile?: boolean;
  reconcileScope?: ReconciliationScope;
  seed?: string;
}

export interface ContinuousIngestItemResult {
  sourceId: string;
  contentDigest: string;
  created: boolean;
  trustClass: string;
  title: string;
}

export interface ContinuousIngestCycleResult {
  cycleId: string;
  cycleStatus: ContinuousIngestCycleStatus;
  adapter: ContinuousIngestAdapterKind;
  ingested: ContinuousIngestItemResult[];
  reconcileRunId?: string;
  reconcileOutcome: "completed" | "failed" | "refused" | "skipped_unauthorized";
  incomplete: boolean;
  authoritativeCurrent: boolean;
  status: typeof CONTINUOUS_INGEST_PRODUCT_STATUS;
  /** Always null — CONTINUOUS_INGESTION_READY is never emitted here. */
  readinessClaim: null;
  nonClaims: typeof CONTINUOUS_INGEST_NON_CLAIMS;
  warnings: string[];
}

/** Hard-false: continuous ingest never emits CONTINUOUS_INGESTION_READY. */
export function continuousIngestEmitsReady(): false {
  return false;
}

/**
 * Hard-false: failed/partial reconcile or incomplete cycles must not advance
 * the success watermark. Only COMPLETED && !incomplete reconcile runs may.
 */
export function failedOrPartialAdvancesSuccessWatermark(): false {
  return false;
}

/** Hard-false: unknown / failed / incomplete posture is never “healthy”. */
export function unknownEqualsHealthy(): false {
  return false;
}

function requireContinuousIngestAuthorize(
  token: string | undefined,
): asserts token is typeof AUTHORIZE_CONTINUOUS_INGEST {
  if (token !== AUTHORIZE_CONTINUOUS_INGEST) {
    throw new CriDomainError(
      "AUTHORIZATION_DENIED",
      `continuous ingest requires authorizeContinuousIngest=${AUTHORIZE_CONTINUOUS_INGEST}`,
      { received: token ?? null },
    );
  }
}

function ensureCycleMap(s: {
  continuousIngestCycles?: Record<string, ContinuousIngestCycleRun>;
}): Record<string, ContinuousIngestCycleRun> {
  if (!s.continuousIngestCycles) s.continuousIngestCycles = {};
  return s.continuousIngestCycles;
}

function persistCycle(
  store: CriResearchStore,
  cycle: ContinuousIngestCycleRun,
  historyKind: string,
  summary: string,
): void {
  store.mutate((s) => {
    const map = ensureCycleMap(s);
    map[cycle.id] = { ...cycle };
    store.appendHistory(s, {
      at: cycle.completedAt ?? cycle.startedAt,
      kind: historyKind,
      summary,
      refs: {
        cycleId: cycle.id,
        reconcileRunId: cycle.reconcileRunId ?? "",
        status: cycle.status,
      },
    });
  });
}

export function getContinuousIngestCycle(
  store: CriResearchStore,
  cycleId: string,
): ContinuousIngestCycleRun | undefined {
  return store.get().continuousIngestCycles?.[cycleId];
}

export function listContinuousIngestCycles(
  store: CriResearchStore,
): ContinuousIngestCycleRun[] {
  return Object.values(store.get().continuousIngestCycles ?? {}).sort((a, b) =>
    (b.startedAt ?? "").localeCompare(a.startedAt ?? ""),
  );
}

export function latestContinuousIngestCycle(
  store: CriResearchStore,
): ContinuousIngestCycleRun | undefined {
  return listContinuousIngestCycles(store)[0];
}

/**
 * Operator visibility: last cycle outcome is never treated as healthy when
 * failed/incomplete/unknown, and never as CONTINUOUS_INGESTION_READY.
 */
export function inspectContinuousIngestVisibility(store: CriResearchStore): {
  lastCycle?: ContinuousIngestCycleRun;
  lastCycleHealthy: false | true;
  readinessClaim: null;
  unknownEqualsHealthy: false;
  failedOrPartialAdvancesSuccessWatermark: false;
  continuousIngestEmitsReady: false;
  humanSummary: string;
} {
  const last = latestContinuousIngestCycle(store);
  const healthy =
    last != null &&
    last.status === "COMPLETED" &&
    !last.incomplete &&
    last.reconcileOutcome === "completed" &&
    last.readinessClaim === null;
  const humanSummary = !last
    ? "No continuous-ingest cycle recorded — posture unknown; unknown ≠ healthy; READY not claimed."
    : last.status === "COMPLETED" && !last.incomplete
      ? `Last cycle ${last.id} COMPLETED (reconcile=${last.reconcileOutcome}); readinessClaim=null; not CONTINUOUS_INGESTION_READY.`
      : `Last cycle ${last.id} status=${last.status} incomplete=${last.incomplete} reconcile=${last.reconcileOutcome} — not healthy; watermark not advanced by this cycle; READY not claimed.`;
  return {
    lastCycle: last,
    lastCycleHealthy: healthy ? true : false,
    readinessClaim: null,
    unknownEqualsHealthy: false,
    failedOrPartialAdvancesSuccessWatermark: false,
    continuousIngestEmitsReady: false,
    humanSummary,
  };
}

/**
 * Run one continuous-ingest cycle: ingest feed items, then mandatory reconcile.
 * Sources remain QUARANTINED. Fail closed on auth / reconcile failure.
 * Persists cycle ledger (CRI-OPS-02). Does not write freshness watermarks.
 */
export function runContinuousIngestCycle(
  store: CriResearchStore,
  repoRoot: string,
  input: ContinuousIngestCycleInput,
): ContinuousIngestCycleResult {
  requireReconcileOperator(input.auth);
  requireContinuousIngestAuthorize(input.authorizeContinuousIngest);

  if (!input.feedItems || input.feedItems.length === 0) {
    throw new CriDomainError(
      "INVALID_ARGUMENT",
      "continuous ingest cycle requires at least one feed item",
    );
  }

  const warnings: string[] = [];
  const ingested: ContinuousIngestItemResult[] = [];
  const startedAt = new Date().toISOString();
  const cycleId = newSrmId("ingestCycle", {
    seed: input.seed ?? `${input.adapter}:${Date.now()}`,
  });
  const actor = actorLabel(input.auth);

  // Persist IN_PROGRESS early so failed cycles remain auditable.
  const inProgress: ContinuousIngestCycleRun = {
    id: cycleId,
    status: "IN_PROGRESS",
    adapter: input.adapter,
    startedAt,
    initiatingActor: actor,
    feedContentDigests: [],
    ingestedSourceIds: [],
    reconcileOutcome: "pending",
    incomplete: true,
    readinessClaim: null,
    warnings: [],
  };
  persistCycle(
    store,
    inProgress,
    "CONTINUOUS_INGEST_CYCLE_STARTED",
    `Continuous ingest cycle ${cycleId} started (${input.adapter})`,
  );

  for (const item of input.feedItems) {
    const result = ingestResearchSource(store, repoRoot, {
      artifactPath: item.artifactPath,
      title: item.title,
      publisher: item.publisher,
      publishedAt: item.publishedAt,
      sourceUri: item.sourceUri,
      evidenceClass: item.evidenceClass,
      contentType: item.contentType,
      seed: item.seed ?? `${cycleId}:${item.title}`,
    });
    if (result.source.trustClass !== "QUARANTINED" && result.created) {
      warnings.push(
        `unexpected trustClass=${result.source.trustClass} for ${result.source.id}`,
      );
    }
    if (result.warnings.length) {
      warnings.push(...result.warnings.map((w) => `${result.source.id}: ${w}`));
    }
    ingested.push({
      sourceId: result.source.id,
      contentDigest: result.source.contentDigest,
      created: result.created,
      trustClass: result.source.trustClass,
      title: result.source.title,
    });
  }

  const requireReconcile = input.requireReconcile !== false;
  let reconcileOutcome: ContinuousIngestCycleResult["reconcileOutcome"] =
    "refused";
  let reconcileRunId: string | undefined;
  let authoritativeCurrent = false;
  let cycleStatus: ContinuousIngestCycleStatus = "FAILED";
  let incomplete = true;

  const finish = (
    status: ContinuousIngestCycleStatus,
    outcome: ContinuousIngestCycleResult["reconcileOutcome"],
    inc: boolean,
  ): ContinuousIngestCycleRun => {
    const completedAt = new Date().toISOString();
    const cycle: ContinuousIngestCycleRun = {
      id: cycleId,
      status,
      adapter: input.adapter,
      startedAt,
      completedAt,
      initiatingActor: actor,
      feedContentDigests: ingested.map((i) => i.contentDigest),
      ingestedSourceIds: ingested.map((i) => i.sourceId),
      reconcileRunId,
      reconcileOutcome: outcome,
      incomplete: inc,
      readinessClaim: null,
      warnings: [...warnings],
    };
    persistCycle(
      store,
      cycle,
      status === "COMPLETED"
        ? "CONTINUOUS_INGEST_CYCLE_COMPLETED"
        : status === "INCOMPLETE"
          ? "CONTINUOUS_INGEST_CYCLE_INCOMPLETE"
          : "CONTINUOUS_INGEST_CYCLE_FAILED",
      `Continuous ingest cycle ${cycleId} ${status}; incomplete=${inc}; reconcile=${outcome}; readinessClaim=null; watermark not advanced by cycle`,
    );
    return cycle;
  };

  if (!requireReconcile) {
    reconcileOutcome = "skipped_unauthorized";
    warnings.push(
      "requireReconcile=false is non-authoritative; cycle cannot claim current freshness; watermark not advanced",
    );
    finish("INCOMPLETE", reconcileOutcome, true);
    return {
      cycleId,
      cycleStatus: "INCOMPLETE",
      adapter: input.adapter,
      ingested,
      reconcileRunId,
      reconcileOutcome,
      incomplete: true,
      authoritativeCurrent: false,
      status: CONTINUOUS_INGEST_PRODUCT_STATUS,
      readinessClaim: null,
      nonClaims: CONTINUOUS_INGEST_NON_CLAIMS,
      warnings,
    };
  }

  try {
    const recon = runOperationalReconciliation(store, {
      auth: input.auth,
      scope: input.reconcileScope ?? {},
      seed: `${cycleId}:reconcile`,
    });
    reconcileRunId = recon.run.id;
    if (recon.run.status === "COMPLETED" && !recon.run.incomplete) {
      reconcileOutcome = "completed";
      cycleStatus = "COMPLETED";
      incomplete = false;
    } else if (recon.run.status === "INCOMPLETE" || recon.run.incomplete) {
      reconcileOutcome = "failed";
      cycleStatus = "INCOMPLETE";
      incomplete = true;
      warnings.push(
        `reconcile status=${recon.run.status} incomplete=${recon.run.incomplete}; refusing authoritative current; watermark not advanced`,
      );
    } else {
      reconcileOutcome = "failed";
      cycleStatus = "FAILED";
      incomplete = true;
      warnings.push(
        `reconcile status=${recon.run.status} incomplete=${recon.run.incomplete}; refusing authoritative current; watermark not advanced`,
      );
    }
    const status = inspectReconciliationStatus(store, {
      scope: input.reconcileScope ?? {},
    });
    authoritativeCurrent =
      reconcileOutcome === "completed" && status.authoritativeCurrent;
  } catch (err) {
    reconcileOutcome = "failed";
    cycleStatus = "FAILED";
    incomplete = true;
    const msg = err instanceof Error ? err.message : String(err);
    warnings.push(`reconcile failed closed: ${msg}`);
    finish("FAILED", "failed", true);
    throw new CriDomainError(
      "LIFECYCLE_VIOLATION",
      `continuous ingest cycle ${cycleId} refused: mandatory reconcile failed (${msg})`,
      { cycleId, cause: msg },
    );
  }

  finish(cycleStatus, reconcileOutcome, incomplete);

  if (reconcileOutcome !== "completed") {
    throw new CriDomainError(
      "LIFECYCLE_VIOLATION",
      `continuous ingest cycle ${cycleId} refused: reconcile did not complete`,
      { cycleId, reconcileOutcome, reconcileRunId, cycleStatus },
    );
  }

  return {
    cycleId,
    cycleStatus,
    adapter: input.adapter,
    ingested,
    reconcileRunId,
    reconcileOutcome,
    incomplete,
    authoritativeCurrent,
    status: CONTINUOUS_INGEST_PRODUCT_STATUS,
    readinessClaim: null,
    nonClaims: CONTINUOUS_INGEST_NON_CLAIMS,
    warnings,
  };
}

export interface ContinuousIngestProductEvidence {
  engineeringSlice: typeof CONTINUOUS_INGEST_ENGINEERING_SLICE;
  productStatus: typeof CONTINUOUS_INGEST_PRODUCT_STATUS;
  trackState: "IMPLEMENTATION_AUTHORIZED";
  readinessClaim: null;
  forbiddenReadyToken: typeof CONTINUOUS_INGESTION_READY_FORBIDDEN;
  nonClaims: typeof CONTINUOUS_INGEST_NON_CLAIMS;
  packDocuments: string[];
  evidencePath: typeof CONTINUOUS_INGEST_EVIDENCE_PATH;
  adapters: ContinuousIngestAdapterKind[];
  mandatoryReconcileCoupling: true;
  autoTrustElevation: false;
}

export function buildContinuousIngestProductEvidence(): ContinuousIngestProductEvidence {
  return {
    engineeringSlice: CONTINUOUS_INGEST_ENGINEERING_SLICE,
    productStatus: CONTINUOUS_INGEST_PRODUCT_STATUS,
    trackState: "IMPLEMENTATION_AUTHORIZED",
    readinessClaim: null,
    forbiddenReadyToken: CONTINUOUS_INGESTION_READY_FORBIDDEN,
    nonClaims: CONTINUOUS_INGEST_NON_CLAIMS,
    packDocuments: [...CONTINUOUS_INGEST_PACK_DOCUMENTS],
    evidencePath: CONTINUOUS_INGEST_EVIDENCE_PATH,
    adapters: ["scheduled-poll", "webhook-batch", "manual-feed"],
    mandatoryReconcileCoupling: true,
    autoTrustElevation: false,
  };
}

export function continuousIngestProductDigest(
  evidence: ContinuousIngestProductEvidence = buildContinuousIngestProductEvidence(),
): string {
  return createHash("sha256")
    .update(JSON.stringify(evidence), "utf8")
    .digest("hex");
}

export function assertContinuousIngestEvidenceConsistent(repoRoot: string): {
  digest: string;
} & ContinuousIngestProductEvidence {
  const expected = buildContinuousIngestProductEvidence();
  const expectedDigest = continuousIngestProductDigest(expected);
  const full = path.join(repoRoot, CONTINUOUS_INGEST_EVIDENCE_PATH);
  const onDisk = JSON.parse(readFileSync(full, "utf8")) as ContinuousIngestProductEvidence & {
    digest: string;
  };
  const { digest: _d, ...fields } = onDisk;
  if (JSON.stringify(fields) !== JSON.stringify(expected)) {
    throw new Error("continuous-ingest product evidence fields mismatch");
  }
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `continuous-ingest evidence digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  if (!existsSync(path.join(repoRoot, "docs/ops-ingest"))) {
    throw new Error("docs/ops-ingest execution tree missing while IMPLEMENTATION_AUTHORIZED");
  }
  return onDisk;
}
