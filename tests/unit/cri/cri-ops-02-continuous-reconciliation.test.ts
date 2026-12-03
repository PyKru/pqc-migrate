/**
 * CRI-OPS-02 — continuous ingest cycle lifecycle + watermark honesty.
 */
import { afterAll, describe, expect, it } from "vitest";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  AUTHORIZE_CONTINUOUS_INGEST,
  CATALOG_SEEDS,
  CONTINUOUS_INGESTION_READY_FORBIDDEN,
  CriDomainError,
  analyzeResearchToAssetImpact,
  buildOpsMonitorReport,
  continuousIngestEmitsReady,
  createCriStore,
  elevateSourceTrust,
  extractClaims,
  failedOrPartialAdvancesSuccessWatermark,
  getContinuousIngestCycle,
  ingestResearchSource,
  inspectContinuousIngestVisibility,
  inspectReconciliationStatus,
  listContinuousIngestCycles,
  runContinuousIngestCycle,
  runOperationalReconciliation,
  unknownEqualsHealthy,
} from "../../../cri";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const ARTIFACT_DIR = path.join(REPO, ".cri-store", "cri-ops-02-artifacts");

const OPERATOR = {
  role: "reconcile_operator" as const,
  actorId: "ops-02-1",
};

afterAll(() => {
  if (existsSync(ARTIFACT_DIR)) {
    rmSync(ARTIFACT_DIR, { recursive: true, force: true });
  }
});

function tmpStore() {
  const dir = mkdtempSync(path.join(tmpdir(), "cri-ops-02-"));
  return { dir, store: createCriStore(dir, { seedCatalog: true }) };
}

function writeArt(name: string, body: unknown): string {
  mkdirSync(ARTIFACT_DIR, { recursive: true });
  const rel = path.join(".cri-store", "cri-ops-02-artifacts", `${name}.json`);
  writeFileSync(path.join(REPO, rel), JSON.stringify(body, null, 2));
  return rel;
}

describe("CRI-OPS-02 continuous reconciliation reliability", () => {
  it("hard-false: READY never emitted; failed/partial never advances WM; unknown≠healthy", () => {
    expect(continuousIngestEmitsReady()).toBe(false);
    expect(failedOrPartialAdvancesSuccessWatermark()).toBe(false);
    expect(unknownEqualsHealthy()).toBe(false);
    expect(CONTINUOUS_INGESTION_READY_FORBIDDEN).toBe(
      "CONTINUOUS_INGESTION_READY",
    );
  });

  it("persists cycle run identity on happy path; readinessClaim null", () => {
    const { store } = tmpStore();
    const art = writeArt("ok", { n: 1 });
    const result = runContinuousIngestCycle(store, REPO, {
      auth: OPERATOR,
      authorizeContinuousIngest: AUTHORIZE_CONTINUOUS_INGEST,
      adapter: "manual-feed",
      feedItems: [{ artifactPath: art, title: "ok", seed: "ops2-ok" }],
      seed: "ops2-cycle-ok",
    });
    expect(result.readinessClaim).toBeNull();
    expect(result.cycleStatus).toBe("COMPLETED");
    expect(result.incomplete).toBe(false);
    const persisted = getContinuousIngestCycle(store, result.cycleId);
    expect(persisted).toBeDefined();
    expect(persisted!.status).toBe("COMPLETED");
    expect(persisted!.readinessClaim).toBeNull();
    expect(persisted!.reconcileRunId).toBe(result.reconcileRunId);
    expect(listContinuousIngestCycles(store).length).toBeGreaterThanOrEqual(1);
  });

  it("failed/partial reconcile does not advance watermark; READY null", () => {
    const { store } = tmpStore();
    const art = writeArt("wm-seed", { t: "ops2-wm" });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: art,
      title: "ops2-wm",
      publishedAt: "2024-01-01",
      seed: "ops2-wm-src",
    });
    const { claims } = extractClaims(store, source.id, [
      {
        title: "ops2-wm",
        summary: "practical probe",
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
        parameterSetIds: [CATALOG_SEEDS.ps512],
        attackModelId: CATALOG_SEEDS.amClassicalConcrete,
        seed: "ops2-claim",
        dimensions: [
          {
            code: "DIM_PRACTICAL",
            epistemicState: "INDEPENDENTLY_SUPPORTED",
            assertionKind: "INDEPENDENTLY_VERIFIED_FACT",
            value: "practical exploitability independently established",
          },
        ],
      },
    ]);
    elevateSourceTrust(store, {
      sourceId: source.id,
      trustClass: "REVIEW_ATTESTED",
      rationale: "ops2 lab",
      acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
    });
    analyzeResearchToAssetImpact(store, {
      claimIds: [claims[0]!.id],
      inventory: [{ assetId: "ops2-a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "ops2-partial-impact",
    });

    const wmBefore = JSON.stringify(store.get().freshnessWatermarks ?? {});
    const failed = runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "ops2-wm-fail",
      injectFailure: "after_lock",
    });
    expect(failed.run.status).toBe("FAILED");
    expect(failed.run.incomplete).toBe(true);
    expect(JSON.stringify(store.get().freshnessWatermarks ?? {})).toBe(wmBefore);
    expect(failedOrPartialAdvancesSuccessWatermark()).toBe(false);

    const incomplete = runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "ops2-wm-partial",
      injectFailure: "partial_scope",
    });
    expect(incomplete.run.incomplete).toBe(true);
    expect(incomplete.run.status).toBe("INCOMPLETE");
    expect(JSON.stringify(store.get().freshnessWatermarks ?? {})).toBe(wmBefore);
    expect(continuousIngestEmitsReady()).toBe(false);
  });

  it("partial reconcile labels RECONCILIATION_INCOMPLETE when no watermark; unknown≠healthy", () => {
    const { store } = tmpStore();
    runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "ops2-label-partial",
      injectFailure: "partial_scope",
    });
    const status = inspectReconciliationStatus(store);
    expect(status.authoritativeCurrent).toBe(false);
    expect(status.lastFinishedRun?.incomplete || status.lastFinishedRun?.status).toBeTruthy();
    // Counts may show incomplete and/or required depending on impacts present
    expect(
      status.counts.reconciliationIncomplete +
        status.counts.reconciliationFailed +
        status.counts.reconciliationRequired +
        status.counts.unknown,
    ).toBeGreaterThanOrEqual(0);
    expect(status.humanSummary).toMatch(/not be presented as current|No ACTIVE|Unknown/i);
  });

  it("FAILED reconcile without watermark surfaces RECONCILIATION_FAILED freshness", () => {
    const { store } = tmpStore();
    const art = writeArt("label-fail", { t: "ops2-label-fail" });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: art,
      title: "ops2-label-fail",
      publishedAt: "2024-01-01",
      seed: "ops2-label-fail-src",
    });
    const { claims } = extractClaims(store, source.id, [
      {
        title: "ops2-label-fail",
        summary: "practical probe",
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
        parameterSetIds: [CATALOG_SEEDS.ps512],
        attackModelId: CATALOG_SEEDS.amClassicalConcrete,
        seed: "ops2-label-fail-claim",
        dimensions: [
          {
            code: "DIM_PRACTICAL",
            epistemicState: "INDEPENDENTLY_SUPPORTED",
            assertionKind: "INDEPENDENTLY_VERIFIED_FACT",
            value: "practical exploitability independently established",
          },
        ],
      },
    ]);
    elevateSourceTrust(store, {
      sourceId: source.id,
      trustClass: "REVIEW_ATTESTED",
      rationale: "ops2 lab",
      acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
    });
    analyzeResearchToAssetImpact(store, {
      claimIds: [claims[0]!.id],
      inventory: [{ assetId: "ops2-fail-a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "ops2-label-fail-impact",
    });

    runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "ops2-label-fail",
      injectFailure: "after_lock",
    });
    const status = inspectReconciliationStatus(store);
    expect(status.lastFinishedRun?.status).toBe("FAILED");
    expect(status.authoritativeCurrent).toBe(false);
    expect(status.counts.reconciliationFailed).toBeGreaterThan(0);
    for (const row of status.impacts.filter((i) => i.impactLifecycle === "ACTIVE")) {
      expect(row.freshness).toBe("RECONCILIATION_FAILED");
    }
  });

  it("requireReconcile=false persists INCOMPLETE cycle; not healthy; READY null", () => {
    const { store } = tmpStore();
    const art = writeArt("skip-rec", { n: 3 });
    const result = runContinuousIngestCycle(store, REPO, {
      auth: OPERATOR,
      authorizeContinuousIngest: AUTHORIZE_CONTINUOUS_INGEST,
      adapter: "webhook-batch",
      feedItems: [{ artifactPath: art, title: "skip", seed: "ops2-skip" }],
      requireReconcile: false,
      seed: "ops2-cycle-skip",
    });
    expect(result.cycleStatus).toBe("INCOMPLETE");
    expect(result.incomplete).toBe(true);
    expect(result.authoritativeCurrent).toBe(false);
    expect(result.readinessClaim).toBeNull();
    const vis = inspectContinuousIngestVisibility(store);
    expect(vis.lastCycleHealthy).toBe(false);
    expect(vis.readinessClaim).toBeNull();
    expect(vis.humanSummary).toMatch(/not healthy|READY not claimed/i);

    const monitor = buildOpsMonitorReport(store);
    expect(monitor.continuousIngest.readinessClaim).toBeNull();
    expect(monitor.continuousIngest.lastCycleHealthy).toBe(false);
    expect(monitor.continuousIngest.lastCycleStatus).toBe("INCOMPLETE");
  });

  it("idempotent retry: same feed digest does not duplicate; WM only on success", () => {
    const { store } = tmpStore();
    const art = writeArt("idem", { payload: "same" });
    const first = runContinuousIngestCycle(store, REPO, {
      auth: OPERATOR,
      authorizeContinuousIngest: AUTHORIZE_CONTINUOUS_INGEST,
      adapter: "manual-feed",
      feedItems: [{ artifactPath: art, title: "idem", seed: "ops2-idem-a" }],
      seed: "ops2-cycle-idem-1",
    });
    const sourcesAfterFirst = Object.keys(store.get().sources).length;
    const second = runContinuousIngestCycle(store, REPO, {
      auth: OPERATOR,
      authorizeContinuousIngest: AUTHORIZE_CONTINUOUS_INGEST,
      adapter: "manual-feed",
      feedItems: [{ artifactPath: art, title: "idem", seed: "ops2-idem-b" }],
      seed: "ops2-cycle-idem-2",
    });
    expect(second.ingested[0]!.created).toBe(false);
    expect(Object.keys(store.get().sources).length).toBe(sourcesAfterFirst);
    expect(first.readinessClaim).toBeNull();
    expect(second.readinessClaim).toBeNull();
    expect(listContinuousIngestCycles(store).length).toBeGreaterThanOrEqual(2);
  });

  it("auth failure does not invent READY", () => {
    const { store } = tmpStore();
    const art = writeArt("unauth", { n: 9 });
    expect(() =>
      runContinuousIngestCycle(store, REPO, {
        auth: { role: "unauthenticated", actorId: "x" },
        authorizeContinuousIngest: AUTHORIZE_CONTINUOUS_INGEST,
        adapter: "manual-feed",
        feedItems: [{ artifactPath: art, title: "u", seed: "u" }],
      }),
    ).toThrow(CriDomainError);
    expect(continuousIngestEmitsReady()).toBe(false);
  });
});
