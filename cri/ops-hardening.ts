/**
 * OPS-HARDEN-BEYOND-CADENCE — operational monitoring beyond ENG-17 cadence docs.
 *
 * Productizes cadence compliance evaluation + ops monitoring without:
 * - continuous research ingestion daemon (CONTINUOUS-INGEST separate grant)
 * - scale / multi-host workloads (SCALE-VALIDATION separate grant)
 * - Phase 3 product trees
 * - schema bump (remains cri-srm-1.6.0)
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { CriDomainError } from "./errors";
import {
  actorLabel,
  requireReconcileOperator,
  type CriAuthContext,
} from "./operator-auth";
import {
  inspectContinuousIngestVisibility,
} from "./continuous-ingest";
import {
  inspectReconciliationStatus,
  type ReconciliationStatusReport,
} from "./operational-reconciliation";
import type { CriResearchStore } from "./store";
import type { OpsCadenceAck, OpsMonitoringState } from "./types";

export const OPS_HARDEN_STATUS =
  "CRI_OPS_HARDENING_BEYOND_CADENCE_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW" as const;

export const OPS_HARDEN_ENGINEERING_SLICE = "CRI-OPS-HARDEN-BEYOND-CADENCE" as const;

/** ENG-17 pilot operating-day floor (no daemon). */
export const DEFAULT_CADENCE_FLOOR_MS = 24 * 60 * 60 * 1000;

export const OPS_HARDEN_NON_CLAIMS = [
  "not_continuous_ingestion_daemon",
  "not_scale_validation",
  "not_multi_host_distributed_lock",
  "not_phase_3_authorized",
  "not_enterprise_ready",
  "not_self_approved",
] as const;

export const OPS_HARDEN_CAPABILITIES = [
  "cadence_compliance_evaluator",
  "ops_monitor_report",
  "no_mutation_cadence_ack",
  "same_host_process_exclusive_reconcile_lock",
] as const;

export const OPS_HARDEN_PACK_DOCUMENTS = [
  "docs/cri/ops-hardening/README.md",
  "docs/cri/ops-hardening/implementation.md",
  "docs/cri/ops-hardening/cadence-monitoring.md",
] as const;

export const OPS_HARDEN_EVIDENCE_PATH =
  "docs/evidence/cri/ops-hardening-beyond-cadence.json" as const;

export type CadenceVerdict =
  | "CADENCE_OK"
  | "ACK_COVERS_FLOOR"
  | "CADENCE_BREACH"
  | "CADENCE_UNKNOWN"
  | "RECONCILIATION_IN_PROGRESS";

export interface CadenceComplianceReport {
  status: typeof OPS_HARDEN_STATUS;
  engineeringSlice: typeof OPS_HARDEN_ENGINEERING_SLICE;
  verdict: CadenceVerdict;
  floorMs: number;
  evaluatedAt: string;
  lastSuccessfulReconcileAt?: string;
  lastSuccessfulRunId?: string;
  coveringAckAt?: string;
  ageMs?: number;
  breachByMs?: number;
  authoritativeCurrent: boolean;
  humanSummary: string;
  residuals: {
    "L-OPS-01": "partial_monitor_no_daemon";
    "L-OPS-02": "partial_process_lock_same_host";
    "L-OPS-03": "retained_no_multi_host_claim";
  };
}

export interface OpsMonitorReport {
  status: typeof OPS_HARDEN_STATUS;
  engineeringSlice: typeof OPS_HARDEN_ENGINEERING_SLICE;
  evaluatedAt: string;
  cadence: CadenceComplianceReport;
  freshness: Pick<
    ReconciliationStatusReport,
    | "authoritativeCurrent"
    | "humanSummary"
    | "counts"
    | "lock"
    | "lastSuccessfulReconcileAt"
    | "lastSuccessfulRunId"
    | "lastFinishedRun"
  >;
  /** CRI-OPS-02 continuous-ingest cycle visibility (unknown/failed ≠ healthy). */
  continuousIngest: {
    lastCycleId?: string;
    lastCycleStatus?: string;
    lastCycleIncomplete?: boolean;
    lastCycleHealthy: boolean;
    readinessClaim: null;
    humanSummary: string;
  };
  processLock: {
    mode: "process_exclusive_o_excl";
    file: "reconcile.process.lock";
    sameHostOnly: true;
  };
  nonClaims: typeof OPS_HARDEN_NON_CLAIMS;
  humanSummary: string;
}

export interface OpsHardeningEvidence {
  engineeringSlice: typeof OPS_HARDEN_ENGINEERING_SLICE;
  status: typeof OPS_HARDEN_STATUS;
  schemaVersion: "cri-srm-1.6.0";
  capabilities: typeof OPS_HARDEN_CAPABILITIES;
  nonClaims: typeof OPS_HARDEN_NON_CLAIMS;
  packDocuments: string[];
  evidencePath: string;
  residualDisposition: {
    "L-OPS-01": "partial_monitor_no_daemon";
    "L-OPS-02": "partial_process_lock_same_host";
    "L-OPS-03": "retained_no_multi_host_claim";
  };
}

function ensureOpsMonitoring(s: {
  opsMonitoring?: OpsMonitoringState;
}): OpsMonitoringState {
  if (!s.opsMonitoring) {
    s.opsMonitoring = {
      cadenceFloorMs: DEFAULT_CADENCE_FLOOR_MS,
      noMutationAcks: [],
    };
  }
  if (!s.opsMonitoring.noMutationAcks) s.opsMonitoring.noMutationAcks = [];
  if (s.opsMonitoring.cadenceFloorMs == null) {
    s.opsMonitoring.cadenceFloorMs = DEFAULT_CADENCE_FLOOR_MS;
  }
  return s.opsMonitoring;
}

function latestAckAt(
  store: CriResearchStore,
  externalAckAt?: string,
): string | undefined {
  const acks = store.get().opsMonitoring?.noMutationAcks ?? [];
  const times = acks
    .map((a) => a.at)
    .concat(externalAckAt ? [externalAckAt] : [])
    .filter(Boolean)
    .sort();
  return times.length ? times[times.length - 1] : undefined;
}

/**
 * Evaluate ENG-17 cadence floor against watermarks / no-mutation acks.
 * Operator-invoked — not a continuous ingest daemon.
 */
export function evaluateCadenceCompliance(
  store: CriResearchStore,
  opts?: {
    nowMs?: number;
    floorMs?: number;
    noMutationAckAt?: string;
  },
): CadenceComplianceReport {
  const snap = store.get();
  const floorMs =
    opts?.floorMs ??
    snap.opsMonitoring?.cadenceFloorMs ??
    DEFAULT_CADENCE_FLOOR_MS;
  const evaluatedAt = new Date(opts?.nowMs ?? Date.now()).toISOString();
  const nowMs = Date.parse(evaluatedAt);
  const freshness = inspectReconciliationStatus(store);

  const residuals = {
    "L-OPS-01": "partial_monitor_no_daemon" as const,
    "L-OPS-02": "partial_process_lock_same_host" as const,
    "L-OPS-03": "retained_no_multi_host_claim" as const,
  };

  if (freshness.lock.held) {
    return {
      status: OPS_HARDEN_STATUS,
      engineeringSlice: OPS_HARDEN_ENGINEERING_SLICE,
      verdict: "RECONCILIATION_IN_PROGRESS",
      floorMs,
      evaluatedAt,
      lastSuccessfulReconcileAt: freshness.lastSuccessfulReconcileAt,
      lastSuccessfulRunId: freshness.lastSuccessfulRunId,
      authoritativeCurrent: false,
      humanSummary: `Reconciliation in progress (${freshness.lock.runId}); cadence not evaluated as current.`,
      residuals,
    };
  }

  const lastSuccessfulReconcileAt = freshness.lastSuccessfulReconcileAt;
  const coveringAckAt = latestAckAt(store, opts?.noMutationAckAt);
  const coverageCandidates = [lastSuccessfulReconcileAt, coveringAckAt].filter(
    (x): x is string => Boolean(x),
  );

  if (coverageCandidates.length === 0) {
    return {
      status: OPS_HARDEN_STATUS,
      engineeringSlice: OPS_HARDEN_ENGINEERING_SLICE,
      verdict: "CADENCE_UNKNOWN",
      floorMs,
      evaluatedAt,
      authoritativeCurrent: freshness.authoritativeCurrent,
      humanSummary:
        "No successful reconciliation watermark and no no-mutation cadence ack — freshness/cadence unknown; do not treat as current.",
      residuals,
    };
  }

  const coverageAt = coverageCandidates.sort().at(-1)!;
  const coverageMs = Date.parse(coverageAt);
  const ageMs = Math.max(0, nowMs - coverageMs);
  const coveredByAckOnly =
    !lastSuccessfulReconcileAt ||
    (coveringAckAt != null && coveringAckAt >= (lastSuccessfulReconcileAt ?? ""));

  if (ageMs <= floorMs) {
    const verdict: CadenceVerdict =
      coveredByAckOnly &&
      coveringAckAt != null &&
      (!lastSuccessfulReconcileAt || coveringAckAt > lastSuccessfulReconcileAt)
        ? "ACK_COVERS_FLOOR"
        : "CADENCE_OK";
    return {
      status: OPS_HARDEN_STATUS,
      engineeringSlice: OPS_HARDEN_ENGINEERING_SLICE,
      verdict,
      floorMs,
      evaluatedAt,
      lastSuccessfulReconcileAt,
      lastSuccessfulRunId: freshness.lastSuccessfulRunId,
      coveringAckAt,
      ageMs,
      authoritativeCurrent: freshness.authoritativeCurrent,
      humanSummary:
        verdict === "ACK_COVERS_FLOOR"
          ? `Cadence floor satisfied by no-mutation ack at ${coveringAckAt} (age ${ageMs}ms ≤ floor ${floorMs}ms). Absence of mutation still ≠ scientific currency without reconcile when impacts exist.`
          : `Cadence floor satisfied (age ${ageMs}ms ≤ floor ${floorMs}ms).`,
      residuals,
    };
  }

  return {
    status: OPS_HARDEN_STATUS,
    engineeringSlice: OPS_HARDEN_ENGINEERING_SLICE,
    verdict: "CADENCE_BREACH",
    floorMs,
    evaluatedAt,
    lastSuccessfulReconcileAt,
    lastSuccessfulRunId: freshness.lastSuccessfulRunId,
    coveringAckAt,
    ageMs,
    breachByMs: ageMs - floorMs,
    authoritativeCurrent: freshness.authoritativeCurrent,
    humanSummary: `Cadence BREACH: last coverage at ${coverageAt} is ${ageMs}ms old (floor ${floorMs}ms). Run reconcile-impact or record a no-mutation ack before partner readouts.`,
    residuals,
  };
}

/**
 * Combined ops monitor: freshness + cadence + process-lock posture.
 */
export function buildOpsMonitorReport(
  store: CriResearchStore,
  opts?: {
    nowMs?: number;
    floorMs?: number;
    noMutationAckAt?: string;
  },
): OpsMonitorReport {
  const freshnessFull = inspectReconciliationStatus(store);
  const cadence = evaluateCadenceCompliance(store, opts);
  const ingestVis = inspectContinuousIngestVisibility(store);
  const evaluatedAt = cadence.evaluatedAt;
  const humanSummary = [
    cadence.humanSummary,
    freshnessFull.humanSummary,
    ingestVis.humanSummary,
    "Process lock: same-host O_EXCL reconcile.process.lock (not multi-host / not distributed bus).",
  ].join(" ");

  return {
    status: OPS_HARDEN_STATUS,
    engineeringSlice: OPS_HARDEN_ENGINEERING_SLICE,
    evaluatedAt,
    cadence,
    freshness: {
      authoritativeCurrent: freshnessFull.authoritativeCurrent,
      humanSummary: freshnessFull.humanSummary,
      counts: freshnessFull.counts,
      lock: freshnessFull.lock,
      lastSuccessfulReconcileAt: freshnessFull.lastSuccessfulReconcileAt,
      lastSuccessfulRunId: freshnessFull.lastSuccessfulRunId,
      lastFinishedRun: freshnessFull.lastFinishedRun,
    },
    continuousIngest: {
      lastCycleId: ingestVis.lastCycle?.id,
      lastCycleStatus: ingestVis.lastCycle?.status,
      lastCycleIncomplete: ingestVis.lastCycle?.incomplete,
      lastCycleHealthy: ingestVis.lastCycleHealthy,
      readinessClaim: null,
      humanSummary: ingestVis.humanSummary,
    },
    processLock: {
      mode: "process_exclusive_o_excl",
      file: "reconcile.process.lock",
      sameHostOnly: true,
    },
    nonClaims: OPS_HARDEN_NON_CLAIMS,
    humanSummary,
  };
}

/**
 * Record ENG-17-style "no mutations; status still RECONCILED" daily-floor note.
 * Does not advance freshness watermarks and is not a substitute for reconcile when drift exists.
 */
export function recordNoMutationCadenceAck(
  store: CriResearchStore,
  auth: CriAuthContext,
  opts?: { at?: string; note?: string; seed?: string },
): OpsCadenceAck {
  requireReconcileOperator(auth);
  const freshness = inspectReconciliationStatus(store);
  if (freshness.lock.held) {
    throw new CriDomainError(
      "LIFECYCLE_VIOLATION",
      "cannot record cadence ack while reconciliation lock is held",
      { lock: freshness.lock },
    );
  }
  if (
    freshness.counts.activeImpacts > 0 &&
    !freshness.authoritativeCurrent
  ) {
    throw new CriDomainError(
      "LIFECYCLE_VIOLATION",
      "no-mutation cadence ack refused while ACTIVE impacts are not authoritative-current — run reconcile-impact first",
      {
        authoritativeCurrent: freshness.authoritativeCurrent,
        counts: freshness.counts,
      },
    );
  }

  const at = opts?.at ?? new Date().toISOString();
  const ack: OpsCadenceAck = {
    id: `cadence-ack-${createHash("sha256")
      .update(`${actorLabel(auth)}:${at}:${opts?.seed ?? "ack"}`)
      .digest("hex")
      .slice(0, 16)}`,
    at,
    actor: actorLabel(auth),
    kind: "NO_MUTATION_ACK",
    note:
      opts?.note ??
      "no mutations; status still RECONCILED (operator cadence floor note)",
    authoritativeCurrentAtAck: freshness.authoritativeCurrent,
  };

  store.mutate((s) => {
    const mon = ensureOpsMonitoring(s);
    mon.noMutationAcks = [...(mon.noMutationAcks ?? []), ack];
    mon.lastCadenceCheckAt = at;
    mon.lastCadenceVerdict = "ACK_RECORDED";
    store.appendHistory(s, {
      at,
      kind: "OPS_CADENCE_NO_MUTATION_ACK",
      summary: `Cadence no-mutation ack by ${ack.actor}`,
      refs: { ackId: ack.id },
    });
  });

  return ack;
}

export function buildOpsHardeningEvidence(): OpsHardeningEvidence {
  return {
    engineeringSlice: OPS_HARDEN_ENGINEERING_SLICE,
    status: OPS_HARDEN_STATUS,
    schemaVersion: "cri-srm-1.6.0",
    capabilities: OPS_HARDEN_CAPABILITIES,
    nonClaims: OPS_HARDEN_NON_CLAIMS,
    packDocuments: [...OPS_HARDEN_PACK_DOCUMENTS],
    evidencePath: OPS_HARDEN_EVIDENCE_PATH,
    residualDisposition: {
      "L-OPS-01": "partial_monitor_no_daemon",
      "L-OPS-02": "partial_process_lock_same_host",
      "L-OPS-03": "retained_no_multi_host_claim",
    },
  };
}

export function opsHardeningEvidenceDigest(
  evidence: OpsHardeningEvidence = buildOpsHardeningEvidence(),
): string {
  const canonical = JSON.stringify({
    engineeringSlice: evidence.engineeringSlice,
    status: evidence.status,
    schemaVersion: evidence.schemaVersion,
    capabilities: evidence.capabilities,
    nonClaims: evidence.nonClaims,
    packDocuments: evidence.packDocuments,
    evidencePath: evidence.evidencePath,
    residualDisposition: evidence.residualDisposition,
  });
  return createHash("sha256").update(canonical, "utf8").digest("hex");
}

export function readOpsHardeningEvidenceFile(
  repoRoot: string,
): OpsHardeningEvidence & { digest: string } {
  const full = path.join(repoRoot, OPS_HARDEN_EVIDENCE_PATH);
  return JSON.parse(readFileSync(full, "utf8")) as OpsHardeningEvidence & {
    digest: string;
  };
}

export function assertOpsHardeningEvidenceConsistent(
  repoRoot: string,
): OpsHardeningEvidence & { digest: string } {
  const expected = buildOpsHardeningEvidence();
  const expectedDigest = opsHardeningEvidenceDigest(expected);
  const onDisk = readOpsHardeningEvidenceFile(repoRoot);

  if (onDisk.engineeringSlice !== expected.engineeringSlice) {
    throw new Error("ops-hardening evidence engineeringSlice mismatch");
  }
  if (onDisk.status !== expected.status) {
    throw new Error("ops-hardening evidence status mismatch");
  }
  if (onDisk.schemaVersion !== expected.schemaVersion) {
    throw new Error("ops-hardening evidence schemaVersion mismatch");
  }
  if (JSON.stringify(onDisk.capabilities) !== JSON.stringify(expected.capabilities)) {
    throw new Error("ops-hardening evidence capabilities mismatch");
  }
  if (JSON.stringify(onDisk.nonClaims) !== JSON.stringify(expected.nonClaims)) {
    throw new Error("ops-hardening evidence nonClaims mismatch");
  }
  if (JSON.stringify(onDisk.packDocuments) !== JSON.stringify(expected.packDocuments)) {
    throw new Error("ops-hardening evidence packDocuments mismatch");
  }
  if (
    JSON.stringify(onDisk.residualDisposition) !==
    JSON.stringify(expected.residualDisposition)
  ) {
    throw new Error("ops-hardening evidence residualDisposition mismatch");
  }
  if (onDisk.digest !== expectedDigest) {
    throw new Error(
      `ops-hardening evidence digest mismatch: disk=${onDisk.digest} expected=${expectedDigest}`,
    );
  }
  return onDisk;
}
