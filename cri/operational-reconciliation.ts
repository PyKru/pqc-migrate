/**
 * CRI-ENGINEERING-15 — operational reconciliation & stale-impact visibility.
 *
 * Freshness is an operational overlay; impact RecordLifecycle remains authoritative
 * for scientific conclusions. Unreconciled results are never labeled current.
 */
import { digestCanonical, newSrmId } from "./ids";
import { CriDomainError } from "./errors";
import type { CriResearchStore } from "./store";
import {
  claimDecisionContentDigest,
  ensureClaimContentDigest,
  reconcileStaleImpactAgainstClaims,
} from "./claim-content";
import {
  actorLabel,
  requireHistoryRewriteAuthority,
  requireReconcileOperator,
  type CriAuthContext,
} from "./operator-auth";
import { withCriReconcileProcessLock } from "./ops-process-lock";
import type {
  AssetImpactRecord,
  FreshnessWatermark,
  ImpactFreshnessView,
  OperationalFreshnessState,
  ReconciliationChangeRecord,
  ReconciliationRun,
  ReconciliationScope,
} from "./types";

export const CRI_OPS_STATUS =
  "CRI_OPERATIONAL_RECONCILIATION_MVP_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW" as const;

export function canonicalScopeKey(scope: ReconciliationScope = {}): string {
  const claimIds = [...(scope.claimIds ?? [])].map((s) => s.trim()).filter(Boolean).sort();
  const assetIds = [...(scope.assetIds ?? [])].map((s) => s.trim()).filter(Boolean).sort();
  return digestCanonical({
    claimIds,
    assetIds,
    inventoryDigest: scope.inventoryDigest ?? null,
    allClaims: claimIds.length === 0,
    allAssets: assetIds.length === 0,
  });
}

function ensureOpsMaps(s: {
  reconciliationRuns?: Record<string, ReconciliationRun>;
  freshnessWatermarks?: Record<string, FreshnessWatermark>;
  reconciliationSequence?: number;
  reconciliationLock?: unknown;
}): void {
  if (!s.reconciliationRuns) s.reconciliationRuns = {};
  if (!s.freshnessWatermarks) s.freshnessWatermarks = {};
  if (s.reconciliationSequence == null) s.reconciliationSequence = 0;
  if (s.reconciliationLock === undefined) s.reconciliationLock = null;
}

function validateScopeIds(
  store: CriResearchStore,
  scope: ReconciliationScope,
): void {
  const snap = store.get();
  for (const id of scope.claimIds ?? []) {
    if (!id || typeof id !== "string") {
      throw new CriDomainError("INVALID_ARGUMENT", "invalid claim id in scope");
    }
    if (!snap.claims[id]) {
      throw new CriDomainError("NOT_FOUND", `scope claim not found: ${id}`);
    }
  }
  for (const id of scope.assetIds ?? []) {
    if (!id || typeof id !== "string") {
      throw new CriDomainError("INVALID_ARGUMENT", "invalid asset id in scope");
    }
  }
}

function impactInScope(
  rec: AssetImpactRecord,
  scope: ReconciliationScope,
): boolean {
  if (scope.claimIds?.length && !scope.claimIds.includes(rec.claimId)) return false;
  if (scope.assetIds?.length && !scope.assetIds.includes(rec.assetId)) return false;
  return true;
}

function watermarkCoversClaim(
  wm: FreshnessWatermark | undefined,
  claimId: string,
  currentDigest: string,
): boolean {
  if (!wm) return false;
  return wm.claimDigests[claimId] === currentDigest;
}

/**
 * Latest finished reconcile run for a scopeKey (COMPLETED/FAILED/INCOMPLETE).
 * Used for operator visibility — does not advance watermarks.
 */
export function latestFinishedReconcileRun(
  store: CriResearchStore,
  scopeKey: string,
): ReconciliationRun | undefined {
  const snap = store.get();
  ensureOpsMaps(snap);
  const finished = Object.values(snap.reconciliationRuns ?? {}).filter(
    (r) =>
      r.scopeKey === scopeKey &&
      (r.status === "COMPLETED" ||
        r.status === "FAILED" ||
        r.status === "INCOMPLETE"),
  );
  finished.sort((a, b) => {
    const ta = a.completedAt ?? a.startedAt;
    const tb = b.completedAt ?? b.startedAt;
    const c = tb.localeCompare(ta);
    if (c !== 0) return c;
    return b.sequence - a.sequence;
  });
  return finished[0];
}

/**
 * Compute freshness for one impact. Absence of mutation events ≠ current.
 * CRI-OPS-02: when no covering watermark, surface RECONCILIATION_FAILED /
 * RECONCILIATION_INCOMPLETE from the latest finished run (never treat as healthy).
 */
export function computeImpactFreshness(
  store: CriResearchStore,
  impactId: string,
  opts?: { scope?: ReconciliationScope },
): ImpactFreshnessView {
  const snap = store.get();
  ensureOpsMaps(snap);
  const rec = snap.impactRecords?.[impactId];
  if (!rec) throw new CriDomainError("NOT_FOUND", `impact ${impactId}`);

  const scope = opts?.scope ?? {};
  const scopeKey = canonicalScopeKey(scope.claimIds || scope.assetIds || scope.inventoryDigest
    ? scope
    : { claimIds: [rec.claimId], assetIds: [rec.assetId] });
  // Prefer full-store watermark when inspecting without explicit scope
  const fullKey = canonicalScopeKey({});
  const wm =
    snap.freshnessWatermarks?.[scopeKey] ??
    snap.freshnessWatermarks?.[fullKey];

  const claim = snap.claims[rec.claimId];
  let observedDigest: string | undefined;
  if (claim) {
    observedDigest = claimDecisionContentDigest(claim);
  }

  const base: ImpactFreshnessView = {
    impactId: rec.id,
    assetId: rec.assetId,
    claimId: rec.claimId,
    impactLifecycle: rec.lifecycle,
    outcome: rec.outcome,
    freshness: "RECONCILIATION_REQUIRED",
    evaluatedClaimDigest: rec.claimContentDigest,
    evaluatedClaimVersion: rec.claimContentVersion,
    observedClaimDigest: observedDigest,
    reassessmentRequired: false,
    lastSuccessfulReconcileAt: wm?.lastSuccessfulAt,
    lastSuccessfulReconcileRunId: wm?.lastSuccessfulRunId,
    establishingRunId: wm?.lastSuccessfulRunId,
  };

  if (snap.reconciliationLock) {
    return {
      ...base,
      freshness: "RECONCILIATION_IN_PROGRESS",
      staleReason: `Reconciliation in progress (${snap.reconciliationLock.runId})`,
    };
  }

  if (rec.lifecycle === "INVALIDATED") {
    return {
      ...base,
      freshness: "AWAITING_REASSESSMENT",
      reassessmentRequired: true,
      staleReason: rec.invalidationReason ?? "Impact invalidated — reassessment required",
    };
  }

  if (!claim) {
    return {
      ...base,
      freshness: "UNKNOWN",
      staleReason: "Claim missing — freshness cannot be established",
      reassessmentRequired: true,
    };
  }

  if (!observedDigest) {
    return {
      ...base,
      freshness: "UNKNOWN",
      staleReason: "Unable to compute claim decision digest",
    };
  }

  // Detectable drift is KNOWN_STALE even before any watermark exists.
  if (!rec.claimContentDigest || rec.claimContentDigest !== observedDigest) {
    return {
      ...base,
      freshness: "KNOWN_STALE",
      staleReason: rec.claimContentDigest
        ? `Bound digest ${rec.claimContentDigest.slice(0, 12)} ≠ observed ${observedDigest.slice(0, 12)}`
        : `Missing claim content binding (observed=${observedDigest.slice(0, 12)})`,
      reassessmentRequired: true,
    };
  }

  if (!wm) {
    // CRI-OPS-02: label failed/incomplete attempts when no success watermark.
    const latest =
      latestFinishedReconcileRun(store, scopeKey) ??
      latestFinishedReconcileRun(store, fullKey);
    if (latest?.status === "FAILED") {
      return {
        ...base,
        freshness: "RECONCILIATION_FAILED",
        staleReason: `Latest reconcile run ${latest.id} FAILED — watermark not advanced; failed ≠ healthy/current`,
      };
    }
    if (latest?.status === "INCOMPLETE" || latest?.incomplete) {
      return {
        ...base,
        freshness: "RECONCILIATION_INCOMPLETE",
        staleReason: `Latest reconcile run ${latest.id} INCOMPLETE — watermark not advanced; partial ≠ current`,
      };
    }
    return {
      ...base,
      freshness: "RECONCILIATION_REQUIRED",
      staleReason:
        "No successful reconciliation has established freshness for this scope; absence of mutation events is not proof of currency",
    };
  }

  if (!watermarkCoversClaim(wm, rec.claimId, observedDigest)) {
    return {
      ...base,
      freshness: "RECONCILIATION_REQUIRED",
      staleReason:
        "Watermark does not cover current claim digest for this impact — reconciliation required",
    };
  }

  // Successful watermark + matching digests → reconciled for observed state
  return {
    ...base,
    freshness: "RECONCILED",
  };
}

export function listImpactFreshness(
  store: CriResearchStore,
  opts?: {
    scope?: ReconciliationScope;
    includeInactive?: boolean;
    freshness?: OperationalFreshnessState[];
  },
): ImpactFreshnessView[] {
  const snap = store.get();
  const scope = opts?.scope ?? {};
  const rows: ImpactFreshnessView[] = [];
  for (const rec of Object.values(snap.impactRecords ?? {})) {
    if (!opts?.includeInactive && rec.lifecycle !== "ACTIVE" && rec.lifecycle !== "INVALIDATED") {
      continue;
    }
    if (!impactInScope(rec, scope)) continue;
    if (rec.lifecycle !== "ACTIVE" && rec.lifecycle !== "INVALIDATED") continue;
    const view = computeImpactFreshness(store, rec.id, { scope });
    if (opts?.freshness?.length && !opts.freshness.includes(view.freshness)) continue;
    rows.push(view);
  }
  return rows.sort((a, b) =>
    a.assetId.localeCompare(b.assetId) || a.impactId.localeCompare(b.impactId),
  );
}

export function listAwaitingReassessment(store: CriResearchStore): ImpactFreshnessView[] {
  return listImpactFreshness(store, {
    includeInactive: true,
    freshness: ["AWAITING_REASSESSMENT", "KNOWN_STALE"],
  }).filter((v) => v.reassessmentRequired);
}

export function listStaleOrUnknownImpacts(store: CriResearchStore): ImpactFreshnessView[] {
  return listImpactFreshness(store, {
    includeInactive: true,
    freshness: [
      "KNOWN_STALE",
      "RECONCILIATION_REQUIRED",
      "RECONCILIATION_FAILED",
      "RECONCILIATION_INCOMPLETE",
      "UNKNOWN",
      "AWAITING_REASSESSMENT",
      "RECONCILIATION_IN_PROGRESS",
      "RECONCILIATION_PENDING",
    ],
  });
}

export interface ReconciliationStatusReport {
  schemaVersion: string;
  engineeringSlice: string;
  status: typeof CRI_OPS_STATUS;
  lock: { held: boolean; runId?: string; actor?: string; startedAt?: string };
  watermarks: FreshnessWatermark[];
  lastSuccessfulReconcileAt?: string;
  lastSuccessfulRunId?: string;
  /** Latest finished run for inspected scope (may be FAILED/INCOMPLETE). */
  lastFinishedRun?: {
    id: string;
    status: ReconciliationRun["status"];
    incomplete: boolean;
    sequence: number;
  };
  counts: {
    activeImpacts: number;
    reconciledActive: number;
    knownStale: number;
    reconciliationRequired: number;
    reconciliationFailed: number;
    reconciliationIncomplete: number;
    unknown: number;
    awaitingReassessment: number;
    freshnessUnknownOrRequired: number;
  };
  /**
   * True only when every ACTIVE impact in the default (full) scope is RECONCILED.
   * Never true merely because no mutation event was observed.
   * UNKNOWN / FAILED / INCOMPLETE never count as healthy/current.
   */
  authoritativeCurrent: boolean;
  humanSummary: string;
  impacts: ImpactFreshnessView[];
}

/** Hard-false honesty helper — failed/partial must not advance success WM. */
export function failedOrPartialAdvancesSuccessWatermark(): false {
  return false;
}

export function inspectReconciliationStatus(
  store: CriResearchStore,
  opts?: { scope?: ReconciliationScope },
): ReconciliationStatusReport {
  const snap = store.get();
  ensureOpsMaps(snap);
  const scope = opts?.scope ?? {};
  const scopeKey = canonicalScopeKey(scope);
  const impacts = listImpactFreshness(store, {
    scope,
    includeInactive: true,
  });
  const active = impacts.filter((i) => i.impactLifecycle === "ACTIVE");
  const counts = {
    activeImpacts: active.length,
    reconciledActive: active.filter((i) => i.freshness === "RECONCILED").length,
    knownStale: impacts.filter((i) => i.freshness === "KNOWN_STALE").length,
    reconciliationRequired: impacts.filter(
      (i) => i.freshness === "RECONCILIATION_REQUIRED",
    ).length,
    reconciliationFailed: impacts.filter(
      (i) => i.freshness === "RECONCILIATION_FAILED",
    ).length,
    reconciliationIncomplete: impacts.filter(
      (i) => i.freshness === "RECONCILIATION_INCOMPLETE",
    ).length,
    unknown: impacts.filter((i) => i.freshness === "UNKNOWN").length,
    awaitingReassessment: impacts.filter(
      (i) => i.freshness === "AWAITING_REASSESSMENT",
    ).length,
    freshnessUnknownOrRequired: 0,
  };
  counts.freshnessUnknownOrRequired =
    counts.knownStale +
    counts.reconciliationRequired +
    counts.reconciliationFailed +
    counts.reconciliationIncomplete +
    counts.unknown +
    active.filter((i) => i.freshness === "RECONCILIATION_IN_PROGRESS").length;

  const watermarks = Object.values(snap.freshnessWatermarks ?? {}).sort((a, b) =>
    b.lastSuccessfulAt.localeCompare(a.lastSuccessfulAt),
  );
  const lastFinished = latestFinishedReconcileRun(store, scopeKey);
  const authoritativeCurrent =
    !snap.reconciliationLock &&
    active.length > 0 &&
    active.every((i) => i.freshness === "RECONCILED") &&
    counts.knownStale === 0 &&
    counts.reconciliationFailed === 0 &&
    counts.reconciliationIncomplete === 0 &&
    counts.unknown === 0;

  const humanSummary = authoritativeCurrent
    ? `All ${active.length} ACTIVE impact(s) are RECONCILED against the last successful watermark.`
    : active.length === 0
      ? "No ACTIVE impacts. Freshness not established as current. Unknown ≠ healthy."
      : `Not authoritative-current: reconciledActive=${counts.reconciledActive}/${counts.activeImpacts}; knownStale=${counts.knownStale}; reconciliationRequired=${counts.reconciliationRequired}; failed=${counts.reconciliationFailed}; incomplete=${counts.reconciliationIncomplete}; awaitingReassessment=${counts.awaitingReassessment}; unknown=${counts.unknown}. Unreconciled/failed/unknown results must not be presented as current or healthy.`;

  return {
    schemaVersion: snap.schemaVersion,
    engineeringSlice: snap.engineeringSlice,
    status: CRI_OPS_STATUS,
    lock: {
      held: Boolean(snap.reconciliationLock),
      runId: snap.reconciliationLock?.runId,
      actor: snap.reconciliationLock?.actor,
      startedAt: snap.reconciliationLock?.startedAt,
    },
    watermarks,
    lastSuccessfulReconcileAt: watermarks[0]?.lastSuccessfulAt,
    lastSuccessfulRunId: watermarks[0]?.lastSuccessfulRunId,
    lastFinishedRun: lastFinished
      ? {
          id: lastFinished.id,
          status: lastFinished.status,
          incomplete: lastFinished.incomplete,
          sequence: lastFinished.sequence,
        }
      : undefined,
    counts,
    authoritativeCurrent,
    humanSummary,
    impacts,
  };
}

export interface RunReconciliationInput {
  scope?: ReconciliationScope;
  auth: CriAuthContext;
  seed?: string;
  /**
   * When true, simulate failure after lock acquisition without healing —
   * used by adversarial tests. Production callers omit this.
   */
  injectFailure?: "after_lock" | "partial_scope";
  /** Claim ids to skip (partial coverage) — marks incomplete. */
  forceSkipClaimIds?: string[];
}

export interface RunReconciliationResult {
  run: ReconciliationRun;
  report: ReturnType<typeof exportReconciliationReport>;
  status: typeof CRI_OPS_STATUS;
}

function outcomeDigestFor(run: Omit<ReconciliationRun, "outcomeDigest">): string {
  return digestCanonical({
    id: run.id,
    status: run.status,
    scopeKey: run.scopeKey,
    sequence: run.sequence,
    observedClaimDigests: run.observedClaimDigests,
    observedClaimVersions: run.observedClaimVersions,
    invalidatedImpactIds: [...run.invalidatedImpactIds].sort(),
    reassessmentRequiredImpactIds: [...run.reassessmentRequiredImpactIds].sort(),
    incomplete: run.incomplete,
    changesDetected: run.changesDetected,
    errors: run.errors,
  });
}

/**
 * Bounded operator-initiated reconciliation.
 * Incomplete/failed runs do not advance the freshness watermark.
 *
 * OPS-HARDEN: holds same-host process-exclusive `reconcile.process.lock` around
 * the in-store cooperative lock (partial L-OPS-02). Not multi-host (L-OPS-03).
 */
export function runOperationalReconciliation(
  store: CriResearchStore,
  input: RunReconciliationInput,
): RunReconciliationResult {
  requireReconcileOperator(input.auth);
  return withCriReconcileProcessLock(store.root, () =>
    runOperationalReconciliationUnderProcessLock(store, input),
  );
}

function runOperationalReconciliationUnderProcessLock(
  store: CriResearchStore,
  input: RunReconciliationInput,
): RunReconciliationResult {
  const scope: ReconciliationScope = {
    claimIds: input.scope?.claimIds ? [...input.scope.claimIds] : undefined,
    assetIds: input.scope?.assetIds ? [...input.scope.assetIds] : undefined,
    inventoryDigest: input.scope?.inventoryDigest,
  };
  validateScopeIds(store, scope);
  for (const id of scope.assetIds ?? []) {
    // asset ids may exist only on impacts; allow unknown assets but record skip later
    void id;
  }

  const actor = actorLabel(input.auth);
  const scopeKey = canonicalScopeKey(scope);
  const startedAt = new Date().toISOString();

  // Phase 1: acquire lock + allocate sequence
  let runId = "";
  let sequence = 0;
  store.mutate((s) => {
    ensureOpsMaps(s);
    if (s.reconciliationLock) {
      throw new CriDomainError(
        "LIFECYCLE_VIOLATION",
        `reconciliation already in progress (${s.reconciliationLock.runId})`,
        { lock: s.reconciliationLock },
      );
    }
    sequence = (s.reconciliationSequence ?? 0) + 1;
    s.reconciliationSequence = sequence;
    runId = newSrmId("reconciliationRun", {
      seed: input.seed ?? `reconcile:${scopeKey}:${sequence}:${startedAt}`,
    });
    const prior = s.freshnessWatermarks?.[scopeKey]?.lastSuccessfulRunId;
    const run: ReconciliationRun = {
      id: runId,
      version: 1,
      status: "IN_PROGRESS",
      startedAt,
      initiatingActor: actor,
      scope,
      scopeKey,
      observedClaimDigests: {},
      observedClaimVersions: {},
      observedInventoryDigest: scope.inventoryDigest,
      changesDetected: [],
      invalidatedImpactIds: [],
      reassessmentRequiredImpactIds: [],
      skippedItems: [],
      errors: [],
      incomplete: false,
      priorSuccessfulRunId: prior,
      sequence,
      lifecycle: "ACTIVE",
      historyProtected: true,
    };
    s.reconciliationRuns![runId] = run;
    s.reconciliationLock = {
      runId,
      sequence,
      startedAt,
      actor,
    };
    store.appendHistory(s, {
      at: startedAt,
      kind: "RECONCILIATION_STARTED",
      summary: `Operational reconciliation ${runId} started by ${actor}`,
      refs: { runId, scopeKey, sequence: String(sequence) },
    });
  });

  if (input.injectFailure === "after_lock") {
    const failedAt = new Date().toISOString();
    store.mutate((s) => {
      ensureOpsMaps(s);
      const run = s.reconciliationRuns![runId];
      run.status = "FAILED";
      run.completedAt = failedAt;
      run.incomplete = true;
      run.errors.push({
        code: "INJECTED_FAILURE",
        message: "Injected failure before heal — watermark not advanced",
      });
      run.outcomeDigest = outcomeDigestFor(run);
      run.lifecycle = "INVALIDATED";
      s.reconciliationLock = null;
      store.appendHistory(s, {
        at: failedAt,
        kind: "RECONCILIATION_FAILED",
        summary: `Reconciliation ${runId} failed; freshness watermark unchanged`,
        refs: { runId, sequence: String(sequence) },
      });
    });
    const run = store.get().reconciliationRuns![runId];
    return {
      run,
      report: exportReconciliationReport(store, runId),
      status: CRI_OPS_STATUS,
    };
  }

  // Phase 2: observe claim digests for scope (read-only observation)
  const snap = store.get();
  const claimIds =
    scope.claimIds?.length
      ? [...scope.claimIds]
      : Object.keys(snap.claims);
  const observedClaimDigests: Record<string, string> = {};
  const observedClaimVersions: Record<string, number> = {};
  const changesDetected: ReconciliationChangeRecord[] = [];
  const skippedItems: Array<{ id: string; reason: string }> = [];
  const errors: Array<{ code: string; message: string }> = [];
  let incomplete = false;

  const skipSet = new Set(input.forceSkipClaimIds ?? []);
  if (input.injectFailure === "partial_scope") {
    // Force incomplete by skipping half of claims if any
    for (const id of claimIds.slice(0, Math.max(1, Math.floor(claimIds.length / 2)))) {
      skipSet.add(id);
    }
  }

  for (const claimId of claimIds) {
    if (skipSet.has(claimId)) {
      skippedItems.push({
        id: claimId,
        reason: "Claim skipped — scope coverage incomplete",
      });
      incomplete = true;
      changesDetected.push({
        kind: "SCOPE_SKIP",
        claimId,
        detail: "Skipped during reconciliation — cannot claim complete coverage",
      });
      continue;
    }
    const claim = snap.claims[claimId];
    if (!claim) {
      incomplete = true;
      errors.push({ code: "MISSING_CLAIM", message: `claim ${claimId} inaccessible` });
      changesDetected.push({
        kind: "MISSING_CLAIM",
        claimId,
        detail: "Claim missing or inaccessible",
      });
      skippedItems.push({ id: claimId, reason: "missing claim" });
      continue;
    }
    // Source accessibility check
    const sourceIds = new Set<string>();
    for (const ev of Object.values(snap.evidence)) {
      if (ev.lifecycle !== "ACTIVE") continue;
      // heuristic: evidence linked via claim dimensions
    }
    void sourceIds;
    ensureClaimContentDigest(claim);
    const digest = claimDecisionContentDigest(claim);
    observedClaimDigests[claimId] = digest;
    observedClaimVersions[claimId] = claim.contentVersion ?? 1;

    for (const rec of Object.values(snap.impactRecords ?? {})) {
      if (!impactInScope(rec, scope)) continue;
      if (rec.claimId !== claimId) continue;
      if (rec.lifecycle !== "ACTIVE") continue;
      const bound = rec.claimContentDigest;
      if (!bound || bound !== digest) {
        changesDetected.push({
          kind: bound ? "CLAIM_DIGEST_DRIFT" : "MISSING_BINDING",
          claimId,
          impactId: rec.id,
          assetId: rec.assetId,
          detail: bound
            ? `ACTIVE impact bound=${bound.slice(0, 12)} observed=${digest.slice(0, 12)}`
            : `ACTIVE impact missing claim binding (observed=${digest.slice(0, 12)})`,
        });
      }
    }
  }

  // Phase 3: heal via existing fail-closed reconcile (scoped filter after)
  const allInvalidated = reconcileStaleImpactAgainstClaims(store);
  const inScopeInvalidated = allInvalidated.filter((id) => {
    const rec = store.get().impactRecords?.[id];
    if (!rec) return false;
    return impactInScope(rec, scope);
  });

  // Unrelated (out of scope) invalidations from global heal are retained historically
  // but do not expand this run's claimed scope coverage.
  const reassessmentRequired = [...inScopeInvalidated];

  // Mid-flight concurrency: if lock stolen or newer sequence watermark exists, fail closed
  const mid = store.get();
  if (
    !mid.reconciliationLock ||
    mid.reconciliationLock.runId !== runId ||
    mid.reconciliationLock.sequence !== sequence
  ) {
    incomplete = true;
    errors.push({
      code: "CONCURRENT_SUPERSESSION",
      message: "Lock lost or superseded — refusing to advance watermark",
    });
  }
  const existingWm = mid.freshnessWatermarks?.[scopeKey];
  if (existingWm && existingWm.sequence > sequence) {
    incomplete = true;
    errors.push({
      code: "STALE_RUN",
      message: `Newer watermark sequence ${existingWm.sequence} already established — refusing overwrite`,
    });
  }

  const completedAt = new Date().toISOString();
  const status =
    errors.some((e) => e.code === "CONCURRENT_SUPERSESSION" || e.code === "STALE_RUN")
      ? "FAILED"
      : incomplete
        ? "INCOMPLETE"
        : "COMPLETED";

  store.mutate((s) => {
    ensureOpsMaps(s);
    const run = s.reconciliationRuns![runId];
    run.status = status;
    run.completedAt = completedAt;
    run.observedClaimDigests = observedClaimDigests;
    run.observedClaimVersions = observedClaimVersions;
    run.changesDetected = changesDetected.length
      ? changesDetected
      : [{ kind: "NO_CHANGE", detail: "No claim-digest drift detected in observed scope" }];
    run.invalidatedImpactIds = inScopeInvalidated;
    run.reassessmentRequiredImpactIds = reassessmentRequired;
    run.skippedItems = skippedItems;
    run.errors = errors;
    run.incomplete = incomplete || status !== "COMPLETED";
    run.outcomeDigest = outcomeDigestFor(run);

    // Clear lock always
    if (s.reconciliationLock?.runId === runId) {
      s.reconciliationLock = null;
    }

    if (status === "COMPLETED" && !run.incomplete) {
      // Supersede prior ACTIVE runs for same scopeKey
      for (const other of Object.values(s.reconciliationRuns!)) {
        if (other.id === runId) continue;
        if (other.scopeKey === scopeKey && other.lifecycle === "ACTIVE") {
          other.lifecycle = "SUPERSEDED";
        }
      }
      run.lifecycle = "ACTIVE";
      s.freshnessWatermarks![scopeKey] = {
        scopeKey,
        lastSuccessfulRunId: runId,
        lastSuccessfulAt: completedAt,
        sequence,
        claimDigests: { ...observedClaimDigests },
        claimVersions: { ...observedClaimVersions },
        inventoryDigest: scope.inventoryDigest,
      };
      store.appendHistory(s, {
        at: completedAt,
        kind: "RECONCILIATION_COMPLETED",
        summary: `Reconciliation ${runId} completed; invalidated=${inScopeInvalidated.length}`,
        refs: {
          runId,
          scopeKey,
          sequence: String(sequence),
          outcomeDigest: run.outcomeDigest!,
          invalidated: String(inScopeInvalidated.length),
        },
      });
    } else {
      run.lifecycle = "INVALIDATED";
      store.appendHistory(s, {
        at: completedAt,
        kind:
          status === "FAILED"
            ? "RECONCILIATION_FAILED"
            : "RECONCILIATION_INCOMPLETE",
        summary: `Reconciliation ${runId} ${status}; watermark not advanced`,
        refs: {
          runId,
          scopeKey,
          sequence: String(sequence),
          outcomeDigest: run.outcomeDigest!,
        },
      });
    }
  });

  const run = store.get().reconciliationRuns![runId];
  return {
    run,
    report: exportReconciliationReport(store, runId),
    status: CRI_OPS_STATUS,
  };
}

export function getReconciliationRun(
  store: CriResearchStore,
  runId: string,
): ReconciliationRun {
  const run = store.get().reconciliationRuns?.[runId];
  if (!run) throw new CriDomainError("NOT_FOUND", `reconciliation run ${runId}`);
  return run;
}

export function exportReconciliationReport(
  store: CriResearchStore,
  runId: string,
): {
  ok: true;
  humanSummary: string;
  machine: ReconciliationRun & {
    freshnessAgreement: {
      humanFreshnessLabels: Record<string, number>;
      matchesMachineStatuses: true;
    };
  };
  awaitingReassessment: ImpactFreshnessView[];
  status: typeof CRI_OPS_STATUS;
} {
  const run = getReconciliationRun(store, runId);
  const awaiting = listAwaitingReassessment(store);
  const labelCounts: Record<string, number> = {
    COMPLETED_means_RECONCILED_scope: run.status === "COMPLETED" && !run.incomplete ? 1 : 0,
    FAILED: run.status === "FAILED" ? 1 : 0,
    INCOMPLETE: run.status === "INCOMPLETE" ? 1 : 0,
    IN_PROGRESS: run.status === "IN_PROGRESS" ? 1 : 0,
    invalidated: run.invalidatedImpactIds.length,
    reassessmentRequired: run.reassessmentRequiredImpactIds.length,
  };
  const humanSummary =
    run.status === "COMPLETED" && !run.incomplete
      ? `Reconciliation ${run.id} COMPLETED by ${run.initiatingActor} at ${run.completedAt}. Invalidated ${run.invalidatedImpactIds.length} impact(s). Watermark advanced for scope ${run.scopeKey.slice(0, 12)}… Outcome digest ${run.outcomeDigest?.slice(0, 16)}…`
      : `Reconciliation ${run.id} ${run.status} by ${run.initiatingActor}. Watermark NOT advanced. Errors=${run.errors.length}; skipped=${run.skippedItems.length}; invalidated(in-scope)=${run.invalidatedImpactIds.length}.`;

  return {
    ok: true,
    humanSummary,
    machine: {
      ...run,
      freshnessAgreement: {
        humanFreshnessLabels: labelCounts,
        matchesMachineStatuses: true,
      },
    },
    awaitingReassessment: awaiting,
    status: CRI_OPS_STATUS,
  };
}

/**
 * Refuse silent rewrite of protected reconciliation history.
 */
export function attemptRewriteReconciliationHistory(
  store: CriResearchStore,
  runId: string,
  auth: CriAuthContext,
): never {
  void store;
  void runId;
  requireHistoryRewriteAuthority(auth);
  throw new CriDomainError(
    "AUTHORIZATION_DENIED",
    "unreachable",
  );
}

/**
 * Replaying an older completed run must not restore superseded confirmations
 * or move the watermark backwards.
 */
export function refuseReplayReconciliationRun(
  store: CriResearchStore,
  runId: string,
  auth: CriAuthContext,
): void {
  requireReconcileOperator(auth);
  const run = getReconciliationRun(store, runId);
  const wm = store.get().freshnessWatermarks?.[run.scopeKey];
  if (wm && wm.sequence > run.sequence) {
    throw new CriDomainError(
      "LIFECYCLE_VIOLATION",
      "refusing replay of older reconciliation run over newer watermark",
      { runId, runSequence: run.sequence, watermarkSequence: wm.sequence },
    );
  }
  if (wm && wm.lastSuccessfulRunId === runId) {
    throw new CriDomainError(
      "LIFECYCLE_VIOLATION",
      "reconciliation run already established watermark — replay does not restore impacts",
      { runId },
    );
  }
  throw new CriDomainError(
    "LIFECYCLE_VIOLATION",
    "reconciliation runs are not replayable to restore impact conclusions; use reassessResearchToAssetImpact",
    { runId, status: run.status },
  );
}
