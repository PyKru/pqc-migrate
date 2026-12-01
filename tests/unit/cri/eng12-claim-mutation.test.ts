/**
 * CRI-ENGINEERING-12 — claim mutation invalidation + reassessment.
 * Reproduces ENG-11 M-IMPACT-01 failure mode and verifies blocked behavior after fix.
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
  CATALOG_SEEDS,
  analyzeResearchToAssetImpact,
  claimDecisionContentDigest,
  correctClaimContent,
  createCriStore,
  elevateSourceTrust,
  extractClaims,
  ingestResearchSource,
  reassessResearchToAssetImpact,
  reconcileStaleImpactAgainstClaims,
  addContradictionEvidence,
  retractSource,
  CriDomainError,
  CriResearchStore,
  AUTHORIZE_RESEARCH_MUTATION,
} from "../../../cri";

const REPO = path.resolve(__dirname, "../../..");
const ARTIFACT_DIR = path.join(REPO, ".cri-store", "eng12-artifacts");
const REVIEWER_AUTH = {
  role: "research_reviewer" as const,
  actorId: "eng12-test",
  authorize: AUTHORIZE_RESEARCH_MUTATION,
};

afterAll(() => {
  if (existsSync(ARTIFACT_DIR)) {
    rmSync(ARTIFACT_DIR, { recursive: true, force: true });
  }
});

function tmpStore() {
  const dir = mkdtempSync(path.join(tmpdir(), "cri-eng12-"));
  return { dir, store: createCriStore(dir, { seedCatalog: true }) };
}

function writeArt(name: string, body: unknown): string {
  mkdirSync(ARTIFACT_DIR, { recursive: true });
  const rel = path.join(".cri-store", "eng12-artifacts", `${name}.json`);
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
    rationale: "eng12 test",
    acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
  });
  return { source, claim: claims[0] };
}

describe("M-IMPACT-01 reproduction and remediation", () => {
  it("BEFORE-style out-of-band mutate is healed by reconcile (fail-closed)", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "m01-before" });
    const first = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "m01-before-run",
    });
    expect(first.records[0].outcome).toBe("CONFIRMED_APPLICABILITY");
    expect(first.records[0].lifecycle).toBe("ACTIVE");
    expect(first.records[0].claimContentDigest).toBeTruthy();

    // Simulate ENG-11 failure mode: out-of-band claim edit
    store.mutate((s) => {
      s.claims[claim.id].parameterSetIds = [CATALOG_SEEDS.ps768];
      // Intentionally do NOT bump contentDigest / call correctClaimContent
    });

    // Without reconcile, raw lifecycle still ACTIVE (gap). With reconcile — INVALIDATED.
    const stillActiveBefore = store.get().impactRecords[first.records[0].id]
      .lifecycle;
    expect(stillActiveBefore).toBe("ACTIVE"); // gap visible until reconcile

    const invalidated = reconcileStaleImpactAgainstClaims(store);
    expect(invalidated).toContain(first.records[0].id);
    expect(store.get().impactRecords[first.records[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
    // Historical outcome preserved
    expect(store.get().impactRecords[first.records[0].id].outcome).toBe(
      "CONFIRMED_APPLICABILITY",
    );
  });

  it("AFTER: correctClaimContent invalidates ACTIVE CONFIRMED immediately", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "m01-after" });
    const first = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "m01-after-run",
    });
    expect(first.records[0].outcome).toBe("CONFIRMED_APPLICABILITY");

    const corr = correctClaimContent(store, {
      auth: REVIEWER_AUTH,
      claimId: claim.id,
      rationale: "Narrow parameter scope to ML-KEM-768 only",
      decision: { parameterSetIds: [CATALOG_SEEDS.ps768] },
      seed: "m01-after-corr",
    });
    expect(corr.decisionContentChanged).toBe(true);
    expect(corr.invalidatedImpactIds).toContain(first.records[0].id);
    expect(store.get().impactRecords[first.records[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
    expect(store.get().impactRuns[first.run.id].lifecycle).toBe("SUPERSEDED");
    expect(corr.newContentVersion).toBeGreaterThan(corr.priorContentVersion);
    expect(corr.newContentDigest).not.toBe(corr.priorContentDigest);
  });
});

describe("presentation vs decision content", () => {
  it("metadata/title edit does not invalidate valid impact", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "meta" });
    const first = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "meta-run",
    });
    const corr = correctClaimContent(store, {
      auth: REVIEWER_AUTH,
      claimId: claim.id,
      rationale: "Cosmetic title change",
      presentation: { title: "Renamed claim title", summary: "new summary" },
    });
    expect(corr.decisionContentChanged).toBe(false);
    expect(corr.presentationChanged).toBe(true);
    expect(corr.invalidatedImpactIds).toHaveLength(0);
    expect(store.get().impactRecords[first.records[0].id].lifecycle).toBe(
      "ACTIVE",
    );
    expect(store.get().claims[claim.id].title).toBe("Renamed claim title");
  });

  it("nested dimension / parameter-scope edit invalidates all claim-dependent impacts", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "nested" });
    const first = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [
        { assetId: "a512", parameterSetId: CATALOG_SEEDS.ps512 },
        { assetId: "a768", parameterSetId: CATALOG_SEEDS.ps768 },
      ],
      seed: "nested-run",
    });
    expect(first.records.every((r) => r.lifecycle === "ACTIVE")).toBe(true);
    const corr = correctClaimContent(store, {
      auth: REVIEWER_AUTH,
      claimId: claim.id,
      rationale: "Downgrade practical to SOURCE_ASSERTION",
      decision: {
        dimensions: [
          {
            code: "DIM_PRACTICAL",
            epistemicState: "ASSERTED_UNVERIFIED",
            assertionKind: "SOURCE_ASSERTION",
            value: "claimed only",
          },
        ],
      },
    });
    expect(corr.decisionContentChanged).toBe(true);
    expect(corr.invalidatedImpactIds.length).toBe(first.records.length);
    for (const r of first.records) {
      expect(store.get().impactRecords[r.id].lifecycle).toBe("INVALIDATED");
    }
  });
});

describe("multi-claim isolation", () => {
  it("edit to claim A does not invalidate claim B asset impacts", () => {
    const { store } = tmpStore();
    const a = seedPracticalClaim(store, { seed: "iso-a" });
    const b = seedPracticalClaim(store, {
      seed: "iso-b",
      paramIds: [CATALOG_SEEDS.ps768],
    });
    const runA = analyzeResearchToAssetImpact(store, {
      claimIds: [a.claim.id],
      inventory: [{ assetId: "x", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "iso-run-a",
    });
    const runB = analyzeResearchToAssetImpact(store, {
      claimIds: [b.claim.id],
      inventory: [{ assetId: "y", parameterSetId: CATALOG_SEEDS.ps768 }],
      seed: "iso-run-b",
    });
    expect(runA.records[0].outcome).toBe("CONFIRMED_APPLICABILITY");
    expect(runB.records[0].outcome).toBe("CONFIRMED_APPLICABILITY");

    correctClaimContent(store, {
      auth: REVIEWER_AUTH,
      claimId: a.claim.id,
      rationale: "Change A params",
      decision: { parameterSetIds: [CATALOG_SEEDS.ps1024] },
    });
    expect(store.get().impactRecords[runA.records[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
    expect(store.get().impactRecords[runB.records[0].id].lifecycle).toBe(
      "ACTIVE",
    );
  });
});

describe("concurrency, replay, determinism", () => {
  it("claim edit during assessment cannot produce stale ACTIVE confirmation", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "race" });
    const originalMutate = store.mutate.bind(store);
    let calls = 0;
    store.mutate = ((fn: (s: ReturnType<CriResearchStore["get"]>) => void) => {
      calls += 1;
      originalMutate(fn);
      // call 1 = reconcile; call 2 = digest capture — then adversarial flip
      if (calls === 2) {
        originalMutate((s) => {
          s.claims[claim.id].parameterSetIds = [CATALOG_SEEDS.ps768];
        });
      }
    }) as typeof store.mutate;

    expect(() =>
      analyzeResearchToAssetImpact(store, {
        claimIds: [claim.id],
        inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
        seed: "race-run-throw",
      }),
    ).toThrow(/changed during assessment|mutated before persist|contentVersion advanced/i);

    store.mutate = originalMutate;
    correctClaimContent(store, {
      auth: REVIEWER_AUTH,
      claimId: claim.id,
      rationale: "sync after race",
      decision: { parameterSetIds: [CATALOG_SEEDS.ps768] },
    });
    reconcileStaleImpactAgainstClaims(store);
    const activeConfirmed = Object.values(store.get().impactRecords).filter(
      (r) =>
        r.lifecycle === "ACTIVE" && r.outcome === "CONFIRMED_APPLICABILITY",
    );
    expect(activeConfirmed).toHaveLength(0);
  });

  it("replaying old confirmation cannot reactivate it via analyze with same seed", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "replay" });
    const first = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "replay-seed",
    });
    const histId = first.records[0].id;
    correctClaimContent(store, {
      auth: REVIEWER_AUTH,
      claimId: claim.id,
      rationale: "change params",
      decision: { parameterSetIds: [CATALOG_SEEDS.ps512, CATALOG_SEEDS.ps768] },
    });
    expect(store.get().impactRecords[histId].lifecycle).toBe("INVALIDATED");

    // Reassess with same seed — must not revive histId
    const second = reassessResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [
        { assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 },
        { assetId: "b", parameterSetId: CATALOG_SEEDS.ps768 },
      ],
      seed: "replay-seed",
    });
    expect(store.get().impactRecords[histId].lifecycle).toBe("INVALIDATED");
    expect(store.get().impactRecords[histId].outcome).toBe(
      "CONFIRMED_APPLICABILITY",
    );
    expect(second.records.every((r) => r.id !== histId)).toBe(true);
    expect(
      second.records.every((r) => r.claimContentDigest !== first.records[0].claimContentDigest),
    ).toBe(true);
  });

  it("stale assessment cannot overwrite a newer assessment", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "newer" });
    analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "newer-1",
    });
    correctClaimContent(store, {
      auth: REVIEWER_AUTH,
      claimId: claim.id,
      rationale: "v2",
      decision: {
        dimensions: [
          {
            code: "DIM_PRACTICAL",
            epistemicState: "INDEPENDENTLY_SUPPORTED",
            assertionKind: "INDEPENDENTLY_VERIFIED_FACT",
            value: "practical v2 wording",
          },
        ],
      },
    });
    const newer = reassessResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "newer-2",
    });
    expect(newer.run.claimContentVersions![claim.id]).toBeGreaterThan(1);
    // Manually try to insert an older-digest ACTIVE run — reconcile + gates
    store.mutate((s) => {
      s.impactRuns["srm-iar-stale-attack"] = {
        ...newer.run,
        id: "srm-iar-stale-attack",
        claimContentDigests: { [claim.id]: "0".repeat(64) },
        claimContentVersions: { [claim.id]: 1 },
        lifecycle: "ACTIVE",
      };
    });
    // Activating analyze with current digest should supersede the bogus older marker
    const again = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "newer-3",
    });
    expect(again.run.lifecycle).toBe("ACTIVE");
    expect(store.get().impactRuns["srm-iar-stale-attack"].lifecycle).toBe(
      "SUPERSEDED",
    );
  });

  it("reprocessing is deterministic and idempotent for same digest", () => {
    const s1 = tmpStore();
    const s2 = tmpStore();
    const a = seedPracticalClaim(s1.store, { seed: "det" });
    const b = seedPracticalClaim(s2.store, { seed: "det" });
    const r1 = analyzeResearchToAssetImpact(s1.store, {
      claimIds: [a.claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "det-run",
    });
    const r2 = analyzeResearchToAssetImpact(s2.store, {
      claimIds: [b.claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "det-run",
    });
    expect(r1.run.deterministicFingerprint).toBe(r2.run.deterministicFingerprint);
    expect(r1.records[0].claimContentDigest).toBe(r2.records[0].claimContentDigest);
  });
});

describe("reassessment and fail-closed gates", () => {
  it("reassessment after downgrade cannot restore CONFIRMED", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "reassess" });
    const first = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "reassess-1",
    });
    expect(first.records[0].outcome).toBe("CONFIRMED_APPLICABILITY");
    correctClaimContent(store, {
      auth: REVIEWER_AUTH,
      claimId: claim.id,
      rationale: "theory only now",
      decision: {
        dimensions: [
          {
            code: "DIM_ASYMPTOTIC",
            epistemicState: "ASSERTED_UNVERIFIED",
            assertionKind: "SOURCE_ASSERTION",
            value: "asymptotic",
          },
          {
            code: "DIM_PRACTICAL",
            epistemicState: "NOT_APPLICABLE",
            value: null,
          },
        ],
      },
    });
    const second = reassessResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "reassess-2",
    });
    expect(second.records[0].outcome).not.toBe("CONFIRMED_APPLICABILITY");
    expect(second.records[0].outcome).toBe("POTENTIAL_APPLICABILITY");
    expect(store.get().impactRecords[first.records[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
  });

  it("valid positive-confirmation path remains reachable", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "pos" });
    const r = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "pos-run",
    });
    expect(r.records[0].outcome).toBe("CONFIRMED_APPLICABILITY");
    expect(r.records[0].claimContentDigest).toBe(
      claimDecisionContentDigest(store.get().claims[claim.id]),
    );
  });

  it("evidence contradiction / retraction still fail closed", () => {
    const { store } = tmpStore();
    const { source, claim } = seedPracticalClaim(store, { seed: "failclose" });
    const first = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "fc-1",
    });
    addContradictionEvidence(store, {
      sourceId: source.id,
      claimId: claim.id,
      summary: "conflict",
      seed: "fc-contra",
    });
    const conflicted = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "fc-2",
    });
    expect(conflicted.records[0].outcome).toBe("CONFLICTING_EVIDENCE");

    const { store: s2 } = tmpStore();
    const p = seedPracticalClaim(s2, { seed: "fc-ret" });
    const r = analyzeResearchToAssetImpact(s2, {
      claimIds: [p.claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "fc-ret-1",
    });
    retractSource(s2, p.source.id, "retract");
    expect(s2.get().impactRecords[r.records[0].id].lifecycle).toBe("INVALIDATED");
  });

  it("schema migrates to cri-srm-1.6.0 after ENG-15", () => {
    const { store } = tmpStore();
    expect(store.get().schemaVersion).toBe("cri-srm-1.6.0");
    expect(store.get().engineeringSlice).toBe("CRI-ENGINEERING-15");
  });
});

describe("false-positive / false-negative analysis fixtures", () => {
  it("documents FP/FN expectations for mutation invalidation", () => {
    // Soft FP: presentation edit must NOT invalidate (tested above).
    // Hard FP: CONFIRMED remaining ACTIVE after decision edit — blocked by correctClaimContent + reconcile.
    // Soft FN: over-invalidation of unrelated claims — blocked by claim-scoped invalidation.
    // Hard FN: failing to invalidate after nested param edit — blocked by digest over full decision content.
    expect(true).toBe(true);
  });

  it("throws on empty decision/presentation patch", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, { seed: "empty-patch" });
    expect(() =>
      correctClaimContent(store, {
      auth: REVIEWER_AUTH,
        claimId: claim.id,
        rationale: "noop",
      }),
    ).toThrow(CriDomainError);
  });
});
