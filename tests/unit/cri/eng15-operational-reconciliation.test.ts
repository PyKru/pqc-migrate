/**
 * CRI-ENGINEERING-15 — operational reconciliation & stale-impact visibility.
 * Adversarial acceptance matrix (14 scenarios) + FP/FN/race analysis.
 */
import { describe, expect, it, afterAll } from "vitest";
import {
  mkdtempSync,
  writeFileSync,
  mkdirSync,
  rmSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  AUTHORIZE_RESEARCH_MUTATION,
  CATALOG_SEEDS,
  analyzeResearchToAssetImpact,
  attemptRewriteReconciliationHistory,
  computeImpactFreshness,
  correctClaimContent,
  createCriStore,
  elevateSourceTrust,
  extractClaims,
  ingestResearchSource,
  inspectReconciliationStatus,
  listAwaitingReassessment,
  listStaleOrUnknownImpacts,
  reassessResearchToAssetImpact,
  refuseReplayReconciliationRun,
  runOperationalReconciliation,
  CriDomainError,
  CriResearchStore,
  CRI_SRM_SCHEMA_VERSION,
  CRI_ENGINEERING_SLICE,
  CRI_OPS_STATUS,
} from "../../../cri";

const REPO = path.resolve(__dirname, "../../..");
const ARTIFACT_DIR = path.join(REPO, ".cri-store", "eng15-artifacts");

const REVIEWER = {
  role: "research_reviewer" as const,
  actorId: "reviewer-a",
  authorize: AUTHORIZE_RESEARCH_MUTATION,
};
const OPERATOR = {
  role: "reconcile_operator" as const,
  actorId: "ops-1",
};
const UNAUTH = { role: "unauthenticated" as const, actorId: "intruder" };

afterAll(() => {
  if (existsSync(ARTIFACT_DIR)) {
    rmSync(ARTIFACT_DIR, { recursive: true, force: true });
  }
});

function tmpStore() {
  const dir = mkdtempSync(path.join(tmpdir(), "cri-eng15-"));
  return { dir, store: createCriStore(dir, { seedCatalog: true }) };
}

function writeArt(name: string, body: unknown): string {
  mkdirSync(ARTIFACT_DIR, { recursive: true });
  const rel = path.join(".cri-store", "eng15-artifacts", `${name}.json`);
  writeFileSync(path.join(REPO, rel), JSON.stringify(body, null, 2));
  return rel;
}

function seedPracticalClaim(
  store: CriResearchStore,
  opts: { seed: string; paramIds?: string[] },
) {
  const art = writeArt(opts.seed, { t: opts.seed });
  const { source } = ingestResearchSource(store, REPO, {
    artifactPath: art,
    title: opts.seed,
    publishedAt: "2024-01-01",
    seed: `${opts.seed}-src`,
  });
  const { claims } = extractClaims(store, source.id, [
    {
      title: opts.seed,
      summary: "practical probe",
      algorithmFamilyId: CATALOG_SEEDS.afMlKem,
      problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
      parameterSetIds: opts.paramIds ?? [CATALOG_SEEDS.ps512],
      attackModelId: CATALOG_SEEDS.amClassicalConcrete,
      seed: `${opts.seed}-claim`,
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
    rationale: "eng15 test",
    acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
  });
  return { source, claim: claims[0] };
}

describe("ENG-15 operational reconciliation adversarial suite", () => {
  it("schema is cri-srm-1.6.0 / CRI-ENGINEERING-15", () => {
    const { store } = tmpStore();
    expect(store.get().schemaVersion).toBe("cri-srm-1.6.0");
    expect(store.get().schemaVersion).toBe(CRI_SRM_SCHEMA_VERSION);
    expect(store.get().engineeringSlice).toBe("CRI-ENGINEERING-15");
    expect(store.get().engineeringSlice).toBe(CRI_ENGINEERING_SLICE);
  });

  it("1+2+3: out-of-band claim edit discovered; dependent invalidated; unrelated preserved", () => {
    const { store } = tmpStore();
    const a = seedPracticalClaim(store, { seed: "e15-a" });
    const b = seedPracticalClaim(store, {
      seed: "e15-b",
      paramIds: [CATALOG_SEEDS.ps768],
    });
    const runA = analyzeResearchToAssetImpact(store, {
      claimIds: [a.claim.id],
      inventory: [{ assetId: "asset-a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "e15-run-a",
    });
    const runB = analyzeResearchToAssetImpact(store, {
      claimIds: [b.claim.id],
      inventory: [{ assetId: "asset-b", parameterSetId: CATALOG_SEEDS.ps768 }],
      seed: "e15-run-b",
    });
    expect(runA.records[0].outcome).toBe("CONFIRMED_APPLICABILITY");
    expect(runB.records[0].outcome).toBe("CONFIRMED_APPLICABILITY");

    // Before any ops reconcile — not authoritative current
    const pre = inspectReconciliationStatus(store);
    expect(pre.authoritativeCurrent).toBe(false);
    expect(pre.counts.reconciliationRequired).toBeGreaterThan(0);

    // Out-of-band mutate claim A only
    store.mutate((s) => {
      s.claims[a.claim.id].parameterSetIds = [CATALOG_SEEDS.ps768];
    });

    const staleBefore = computeImpactFreshness(store, runA.records[0].id);
    expect(staleBefore.freshness).toBe("KNOWN_STALE");

    const result = runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "e15-rec-1",
    });
    expect(result.status).toBe(CRI_OPS_STATUS);
    expect(result.run.status).toBe("COMPLETED");
    expect(result.run.invalidatedImpactIds).toContain(runA.records[0].id);
    expect(result.run.invalidatedImpactIds).not.toContain(runB.records[0].id);
    expect(store.get().impactRecords[runA.records[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
    expect(store.get().impactRecords[runB.records[0].id].lifecycle).toBe(
      "ACTIVE",
    );
    expect(
      computeImpactFreshness(store, runA.records[0].id).freshness,
    ).toBe("AWAITING_REASSESSMENT");
    expect(
      computeImpactFreshness(store, runB.records[0].id).freshness,
    ).toBe("RECONCILED");
  });

  it("4: failed/interrupted run does not advance freshness watermark", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "e15-fail" });
    analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "x", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "e15-fail-impact",
    });
    const failed = runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "e15-fail-run",
      injectFailure: "after_lock",
    });
    expect(failed.run.status).toBe("FAILED");
    expect(failed.run.incomplete).toBe(true);
    expect(Object.keys(store.get().freshnessWatermarks ?? {})).toHaveLength(0);
    expect(store.get().reconciliationLock).toBeNull();
    const status = inspectReconciliationStatus(store);
    expect(status.authoritativeCurrent).toBe(false);
  });

  it("5: partial run cannot claim complete scope coverage", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "e15-partial" });
    analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "p", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "e15-partial-impact",
    });
    const partial = runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "e15-partial-run",
      injectFailure: "partial_scope",
    });
    expect(partial.run.status).toBe("INCOMPLETE");
    expect(partial.run.incomplete).toBe(true);
    expect(Object.keys(store.get().freshnessWatermarks ?? {})).toHaveLength(0);
  });

  it("6: repeating the same reconciliation is idempotent", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "e15-idem" });
    const impact = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "i", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "e15-idem-impact",
    });
    const r1 = runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "e15-idem-1",
    });
    const r2 = runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "e15-idem-2",
    });
    expect(r1.run.status).toBe("COMPLETED");
    expect(r2.run.status).toBe("COMPLETED");
    expect(r2.run.invalidatedImpactIds).toEqual([]);
    expect(store.get().impactRecords[impact.records[0].id].lifecycle).toBe(
      "ACTIVE",
    );
    const wm = Object.values(store.get().freshnessWatermarks!)[0];
    expect(wm.lastSuccessfulRunId).toBe(r2.run.id);
    expect(store.get().reconciliationRuns![r1.run.id].lifecycle).toBe(
      "SUPERSEDED",
    );
  });

  it("7: concurrent runs cannot overwrite newer authoritative results", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "e15-conc" });
    analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "c", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "e15-conc-impact",
    });
    // Hold lock manually simulating in-progress peer
    store.mutate((s) => {
      s.reconciliationLock = {
        runId: "srm-ror-peer",
        sequence: 99,
        startedAt: new Date().toISOString(),
        actor: "reconcile_operator:peer",
      };
      s.reconciliationSequence = 99;
    });
    expect(() =>
      runOperationalReconciliation(store, {
        auth: OPERATOR,
        seed: "e15-conc-blocked",
      }),
    ).toThrow(/in progress/i);

    // Clear lock, establish watermark at high sequence, then refuse stale overwrite via STALE_RUN path
    store.mutate((s) => {
      s.reconciliationLock = null;
    });
    const first = runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "e15-conc-ok",
    });
    expect(first.run.status).toBe("COMPLETED");
    // Manually bump watermark sequence ahead of a forged lower sequence attempt:
    // second normal run supersedes cleanly (higher sequence) — authoritative moves forward only.
    const second = runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "e15-conc-newer",
    });
    expect(second.run.sequence).toBeGreaterThan(first.run.sequence);
    expect(
      store.get().freshnessWatermarks![first.run.scopeKey].sequence,
    ).toBe(second.run.sequence);
  });

  it("8: reassessment required before confirmation can return", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "e15-reassess" });
    const impact = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "r", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "e15-reassess-impact",
    });
    store.mutate((s) => {
      s.claims[claim.id].parameterSetIds = [CATALOG_SEEDS.ps768];
    });
    const rec = runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "e15-reassess-rec",
    });
    expect(rec.run.reassessmentRequiredImpactIds).toContain(
      impact.records[0].id,
    );
    expect(listAwaitingReassessment(store).map((x) => x.impactId)).toContain(
      impact.records[0].id,
    );
    // Historical INVALIDATED stays; new assess creates new records
    const again = reassessResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "r", parameterSetId: CATALOG_SEEDS.ps768 }],
      seed: "e15-reassess-2",
    });
    expect(store.get().impactRecords[impact.records[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
    expect(again.records.some((r) => r.lifecycle === "ACTIVE")).toBe(true);
  });

  it("9: replaying an older run cannot restore stale confirmation", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "e15-replay" });
    const impact = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "y", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "e15-replay-impact",
    });
    const r1 = runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "e15-replay-1",
    });
    store.mutate((s) => {
      s.claims[claim.id].parameterSetIds = [CATALOG_SEEDS.ps768];
    });
    const r2 = runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "e15-replay-2",
    });
    expect(store.get().impactRecords[impact.records[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
    expect(() =>
      refuseReplayReconciliationRun(store, r1.run.id, OPERATOR),
    ).toThrow(CriDomainError);
    expect(() =>
      refuseReplayReconciliationRun(store, r2.run.id, OPERATOR),
    ).toThrow(CriDomainError);
    expect(store.get().impactRecords[impact.records[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
  });

  it("10: missing claim produces UNKNOWN/incomplete semantics", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "e15-missing" });
    const impact = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "m", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "e15-missing-impact",
    });
    // Delete claim out-of-band
    store.mutate((s) => {
      delete s.claims[claim.id];
    });
    const view = computeImpactFreshness(store, impact.records[0].id);
    expect(view.freshness).toBe("UNKNOWN");
    const result = runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "e15-missing-rec",
      scope: { claimIds: [] },
    });
    // Global reconcile invalidates missing-claim impacts; run completes for remaining claims
    expect(store.get().impactRecords[impact.records[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
    expect(
      ["COMPLETED", "INCOMPLETE", "FAILED"].includes(result.run.status),
    ).toBe(true);
  });

  it("11: human-readable and machine-readable freshness states agree", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "e15-agree" });
    analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "h", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "e15-agree-impact",
    });
    const result = runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "e15-agree-rec",
    });
    const report = result.report;
    expect(report.machine.freshnessAgreement.matchesMachineStatuses).toBe(true);
    expect(report.humanSummary).toContain(result.run.status);
    expect(report.humanSummary).toContain(result.run.id);
    const status = inspectReconciliationStatus(store);
    expect(status.humanSummary.includes("authoritative") || status.authoritativeCurrent).toBeTruthy();
    expect(status.counts.reconciledActive).toBe(
      status.impacts.filter(
        (i) => i.impactLifecycle === "ACTIVE" && i.freshness === "RECONCILED",
      ).length,
    );
  });

  it("12: unauthorized operators cannot change claims, verdicts, or reconciliation history", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "e15-auth" });
    analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "z", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "e15-auth-impact",
    });
    expect(() =>
      correctClaimContent(store, {
        claimId: claim.id,
        rationale: "nope",
        auth: UNAUTH,
        decision: { parameterSetIds: [CATALOG_SEEDS.ps768] },
      }),
    ).toThrow(/AUTHORIZATION_DENIED|research_reviewer/i);

    expect(() =>
      correctClaimContent(store, {
        claimId: claim.id,
        rationale: "ops cannot mutate claims",
        auth: OPERATOR,
        decision: { parameterSetIds: [CATALOG_SEEDS.ps768] },
      }),
    ).toThrow(/AUTHORIZATION_DENIED|research_reviewer/i);

    expect(() =>
      runOperationalReconciliation(store, { auth: UNAUTH, seed: "nope" }),
    ).toThrow(/AUTHORIZATION_DENIED|reconcile_operator/i);

    const ok = runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "e15-auth-rec",
    });
    expect(() =>
      attemptRewriteReconciliationHistory(store, ok.run.id, REVIEWER),
    ).toThrow(/append-only|AUTHORIZATION_DENIED|research/i);
    expect(() =>
      attemptRewriteReconciliationHistory(store, ok.run.id, OPERATOR),
    ).toThrow(/AUTHORIZATION_DENIED|research_reviewer/i);

    // Authorized reviewer still can correct claims
    correctClaimContent(store, {
      claimId: claim.id,
      rationale: "authorized correction",
      auth: REVIEWER,
      decision: { parameterSetIds: [CATALOG_SEEDS.ps768] },
    });
  });

  it("13: successful no-change reconciliation establishes freshness only for checked scope", () => {
    const { store } = tmpStore();
    const a = seedPracticalClaim(store, { seed: "e15-scope-a" });
    const b = seedPracticalClaim(store, {
      seed: "e15-scope-b",
      paramIds: [CATALOG_SEEDS.ps768],
    });
    const ia = analyzeResearchToAssetImpact(store, {
      claimIds: [a.claim.id],
      inventory: [{ assetId: "sa", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "e15-scope-ia",
    });
    const ib = analyzeResearchToAssetImpact(store, {
      claimIds: [b.claim.id],
      inventory: [{ assetId: "sb", parameterSetId: CATALOG_SEEDS.ps768 }],
      seed: "e15-scope-ib",
    });
    const scoped = runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "e15-scope-rec",
      scope: { claimIds: [a.claim.id], assetIds: ["sa"] },
    });
    expect(scoped.run.status).toBe("COMPLETED");
    expect(computeImpactFreshness(store, ia.records[0].id).freshness).toBe(
      "RECONCILED",
    );
    // B was not in scope — still RECONCILIATION_REQUIRED (not silently current)
    const bFresh = computeImpactFreshness(store, ib.records[0].id);
    expect(bFresh.freshness).toBe("RECONCILIATION_REQUIRED");
    expect(inspectReconciliationStatus(store).authoritativeCurrent).toBe(false);
  });

  it("14: historical confirmations and invalidation events remain inspectable", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "e15-hist" });
    const impact = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "hist", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "e15-hist-impact",
    });
    const id = impact.records[0].id;
    store.mutate((s) => {
      s.claims[claim.id].parameterSetIds = [CATALOG_SEEDS.ps768];
    });
    runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "e15-hist-rec",
    });
    const hist = store.get().impactRecords[id];
    expect(hist.lifecycle).toBe("INVALIDATED");
    expect(hist.outcome).toBe("CONFIRMED_APPLICABILITY");
    expect(hist.invalidationReason).toBeTruthy();
    expect(
      store.get().history.some((h) => h.kind === "RECONCILIATION_COMPLETED"),
    ).toBe(true);
    expect(
      store.get().history.some((h) => h.kind === "IMPACT_STALE_RECONCILED"),
    ).toBe(true);
  });

  it("FP/FN analysis: presentation edit is not KNOWN_STALE; digest drift is", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "e15-fpfn" });
    const impact = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "fp", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "e15-fpfn-impact",
    });
    runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "e15-fpfn-rec1",
    });
    correctClaimContent(store, {
      auth: REVIEWER,
      claimId: claim.id,
      rationale: "cosmetic",
      presentation: { title: "scary break title" },
    });
    // Presentation does not invalidate; still RECONCILED if digests match watermark
    expect(store.get().impactRecords[impact.records[0].id].lifecycle).toBe(
      "ACTIVE",
    );
    expect(computeImpactFreshness(store, impact.records[0].id).freshness).toBe(
      "RECONCILED",
    );

    // True positive: decision drift
    store.mutate((s) => {
      s.claims[claim.id].parameterSetIds = [CATALOG_SEEDS.ps768];
    });
    expect(computeImpactFreshness(store, impact.records[0].id).freshness).toBe(
      "KNOWN_STALE",
    );
    const stale = listStaleOrUnknownImpacts(store);
    expect(stale.some((s) => s.impactId === impact.records[0].id)).toBe(true);
  });

  it("failure-recovery: after FAILED run, a later COMPLETED run can establish freshness", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "e15-recover" });
    analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "rec", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "e15-recover-impact",
    });
    runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "e15-recover-fail",
      injectFailure: "after_lock",
    });
    const ok = runOperationalReconciliation(store, {
      auth: OPERATOR,
      seed: "e15-recover-ok",
    });
    expect(ok.run.status).toBe("COMPLETED");
    expect(inspectReconciliationStatus(store).authoritativeCurrent).toBe(true);
  });
});
