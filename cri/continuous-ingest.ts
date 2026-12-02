/**
 * CONTINUOUS-INGEST product slice — scheduled/webhook/feed adapters with
 * mandatory reconcile coupling.
 *
 * Authorization: explicit per-track APPROVED (Request B) + ENG-ORCH-01 grant.
 * Does **not** emit CONTINUOUS_INGESTION_READY. Does **not** auto-elevate trust.
 * Does **not** authorize Phase 3, BENCH, or scale-validation sibling claims.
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
  requireReconcileOperator,
  type CriAuthContext,
} from "./operator-auth";
import {
  CONTINUOUS_INGESTION_READY_FORBIDDEN,
} from "./ingest-scale-authorization-gate";
import type { CriResearchStore } from "./store";
import type { IngestSourceInput, ReconciliationScope } from "./types";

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
  adapter: ContinuousIngestAdapterKind;
  ingested: ContinuousIngestItemResult[];
  reconcileRunId?: string;
  reconcileOutcome: "completed" | "failed" | "refused" | "skipped_unauthorized";
  authoritativeCurrent: boolean;
  status: typeof CONTINUOUS_INGEST_PRODUCT_STATUS;
  /** Always null — CONTINUOUS_INGESTION_READY is never emitted here. */
  readinessClaim: null;
  nonClaims: typeof CONTINUOUS_INGEST_NON_CLAIMS;
  warnings: string[];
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

/**
 * Run one continuous-ingest cycle: ingest feed items, then mandatory reconcile.
 * Sources remain QUARANTINED. Fail closed on auth / reconcile failure.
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
  const cycleId = newSrmId("ingest-cycle", {
    seed: input.seed ?? `${input.adapter}:${Date.now()}`,
  });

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
      // Defensive: ingestResearchSource always quarantines new sources.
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

  if (!requireReconcile) {
    reconcileOutcome = "skipped_unauthorized";
    warnings.push(
      "requireReconcile=false is non-authoritative; cycle cannot claim current freshness",
    );
  } else {
    try {
      const recon = runOperationalReconciliation(store, {
        auth: input.auth,
        scope: input.reconcileScope ?? {},
        seed: `${cycleId}:reconcile`,
      });
      reconcileRunId = recon.run.id;
      if (recon.run.status === "COMPLETED" && !recon.run.incomplete) {
        reconcileOutcome = "completed";
      } else {
        reconcileOutcome = "failed";
        warnings.push(
          `reconcile status=${recon.run.status} incomplete=${recon.run.incomplete}; refusing authoritative current`,
        );
      }
      const status = inspectReconciliationStatus(store, {
        scope: input.reconcileScope ?? {},
      });
      authoritativeCurrent =
        reconcileOutcome === "completed" && status.authoritativeCurrent;
    } catch (err) {
      reconcileOutcome = "failed";
      const msg = err instanceof Error ? err.message : String(err);
      warnings.push(`reconcile failed closed: ${msg}`);
      throw new CriDomainError(
        "LIFECYCLE_VIOLATION",
        `continuous ingest cycle ${cycleId} refused: mandatory reconcile failed (${msg})`,
        { cycleId, cause: msg },
      );
    }
  }

  if (requireReconcile && reconcileOutcome !== "completed") {
    throw new CriDomainError(
      "LIFECYCLE_VIOLATION",
      `continuous ingest cycle ${cycleId} refused: reconcile did not complete`,
      { cycleId, reconcileOutcome, reconcileRunId },
    );
  }

  return {
    cycleId,
    adapter: input.adapter,
    ingested,
    reconcileRunId,
    reconcileOutcome,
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
