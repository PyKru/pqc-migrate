/**
 * CRI-ENGINEERING-04 — High-severity trust remediation regressions (F-H1, F-H2).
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
  acceptVerifiedReplacementArtifact,
  assessAttack,
  contentSha256,
  createCriStore,
  elevateSourceTrust,
  evaluateApplicability,
  extractClaims,
  ingestResearchSource,
  removeStoredArtifact,
  retractSource,
  substituteStoredArtifact,
  tamperStoredArtifact,
  verifySourceIntegrity,
  addContradictionEvidence,
} from "../../../cri";
import { withLabIrInt01Override } from "./lab-ir-int-01-override";

const REPO = path.resolve(__dirname, "../../..");
const ARTIFACT_DIR = path.join(REPO, ".cri-store", "trust-remediation-artifacts");

afterAll(() => {
  if (existsSync(ARTIFACT_DIR)) {
    rmSync(ARTIFACT_DIR, { recursive: true, force: true });
  }
});

function tmpStore() {
  const dir = mkdtempSync(path.join(tmpdir(), "cri-trust-"));
  return { dir, store: createCriStore(dir, { seedCatalog: true }) };
}

function writeArt(name: string, body: unknown): string {
  mkdirSync(ARTIFACT_DIR, { recursive: true });
  const rel = path.join(".cri-store", "trust-remediation-artifacts", `${name}.json`);
  writeFileSync(path.join(REPO, rel), JSON.stringify(body));
  return rel;
}

function seedPracticalClaim(
  store: ReturnType<typeof createCriStore>,
  seed: string,
  opts?: { elevate?: boolean; independent?: boolean },
) {
  const artifact = writeArt(seed, { seed, n: Math.random() });
  const { source } = ingestResearchSource(store, REPO, {
    artifactPath: artifact,
    title: seed,
    publishedAt: "2024-01-01",
    seed: `${seed}-src`,
  });
  const { claims } = extractClaims(store, source.id, [
    {
      title: "practical claim",
      summary: "practical",
      parameterSetIds: [CATALOG_SEEDS.ps512],
      algorithmFamilyId: CATALOG_SEEDS.afMlKem,
      seed: `${seed}-claim`,
      dimensions: [
        {
          code: "DIM_PRACTICAL",
          epistemicState: "ASSERTED_UNVERIFIED",
          assertionKind: "SOURCE_ASSERTION",
          value: "true",
        },
      ],
    },
  ]);
  if (opts?.elevate) {
    withLabIrInt01Override(() => {
      elevateSourceTrust(store, {
        sourceId: source.id,
        trustClass: "INTEGRITY_VERIFIED",
        rationale: "test elevation",
        acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
      });
    });
  }
  assessAttack(store, {
    claimId: claims[0].id,
    attackModelId: CATALOG_SEEDS.amClassicalConcrete,
    practical: {
      practicalExploitability: true,
      epistemicState: opts?.independent
        ? "INDEPENDENTLY_SUPPORTED"
        : "ASSERTED_UNVERIFIED",
      assertionKind: opts?.independent
        ? "INDEPENDENTLY_VERIFIED_FACT"
        : "SOURCE_ASSERTION",
      rationale: opts?.independent
        ? "independently attested in test"
        : "source assertion only",
    },
  });
  return { source, claim: claims[0] };
}

describe("F-H1 — integrity failure invalidates ACTIVE dependents", () => {
  it("tampered evidence: verify alone INVALIDATEs prior ACTIVE applicability", () => {
    const { store } = tmpStore();
    const { source, claim } = seedPracticalClaim(store, "fh1-tamper", {
      elevate: true,
      independent: true,
    });
    const before = evaluateApplicability(store, {
      claimId: claim.id,
      targets: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
    });
    expect(before.determinations[0].verdict).toBe("APPLICABLE");
    expect(before.determinations[0].lifecycle).toBe("ACTIVE");

    // Unrelated conclusion on another source must remain ACTIVE
    const other = seedPracticalClaim(store, "fh1-other", {
      elevate: true,
      independent: true,
    });
    const unrelated = evaluateApplicability(store, {
      claimId: other.claim.id,
      targets: [{ assetId: "b", parameterSetId: CATALOG_SEEDS.ps512 }],
    });

    tamperStoredArtifact(store, source.id);
    const v = verifySourceIntegrity(store, source.id);
    expect(v.ok).toBe(false);
    expect(v.correction?.invalidatedApplicabilityIds).toContain(
      before.determinations[0].id,
    );
    expect(store.get().applicability[before.determinations[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
    expect(
      store.get().applicability[before.determinations[0].id].invalidationReason,
    ).toMatch(/Digest mismatch|modified/i);
    // Historical verdict preserved
    expect(store.get().applicability[before.determinations[0].id].verdict).toBe(
      "APPLICABLE",
    );
    // Unrelated unaffected
    expect(
      store.get().applicability[unrelated.determinations[0].id].lifecycle,
    ).toBe("ACTIVE");
  });

  it("missing evidence invalidates dependents", () => {
    const { store } = tmpStore();
    const { source, claim } = seedPracticalClaim(store, "fh1-missing", {
      elevate: true,
      independent: true,
    });
    const before = evaluateApplicability(store, {
      claimId: claim.id,
      targets: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
    });
    removeStoredArtifact(store, source.id);
    const v = verifySourceIntegrity(store, source.id);
    expect(v.ok).toBe(false);
    expect(v.failureKind).toBe("missing_artifact");
    expect(store.get().applicability[before.determinations[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
  });

  it("substituted evidence invalidates dependents", () => {
    const { store } = tmpStore();
    const { source, claim } = seedPracticalClaim(store, "fh1-sub", {
      elevate: true,
      independent: true,
    });
    const before = evaluateApplicability(store, {
      claimId: claim.id,
      targets: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
    });
    substituteStoredArtifact(store, source.id, JSON.stringify({ forged: true }));
    const v = verifySourceIntegrity(store, source.id);
    expect(v.ok).toBe(false);
    expect(store.get().applicability[before.determinations[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
  });

  it("restoring bytes after failure does not silently revive INVALIDATED conclusions", () => {
    const { store } = tmpStore();
    const { source, claim } = seedPracticalClaim(store, "fh1-restore", {
      elevate: true,
      independent: true,
    });
    const before = evaluateApplicability(store, {
      claimId: claim.id,
      targets: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
    });
    const original = store.readArtifact(source.artifactRelPath!);
    const originalDigest = source.contentDigest;
    tamperStoredArtifact(store, source.id);
    verifySourceIntegrity(store, source.id);
    expect(store.get().applicability[before.determinations[0].id].lifecycle).toBe(
      "INVALIDATED",
    );

    // Restore original bytes + accept replacement → QUARANTINED only
    store.writeArtifact(source.artifactRelPath!, original);
    acceptVerifiedReplacementArtifact(store, {
      sourceId: source.id,
      newContentDigest: originalDigest,
      summary: "restored original bytes after incident",
    });
    expect(store.get().sources[source.id].trustClass).toBe("QUARANTINED");
    expect(store.get().applicability[before.determinations[0].id].lifecycle).toBe(
      "INVALIDATED",
    );

    // Reassess without elevation → must not APPLICABLE; new record id
    const again = evaluateApplicability(store, {
      claimId: claim.id,
      targets: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
    });
    expect(again.determinations[0].id).not.toBe(before.determinations[0].id);
    expect(again.determinations[0].verdict).not.toBe("APPLICABLE");
    expect(store.get().applicability[before.determinations[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
  });
});

describe("F-H2 — quarantined / SOURCE_ASSERTION cannot yield APPLICABLE", () => {
  it("quarantined practical SOURCE_ASSERTION → INSUFFICIENT_EVIDENCE", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, "fh2-q", { elevate: false });
    const { determinations } = evaluateApplicability(store, {
      claimId: claim.id,
      targets: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
    });
    expect(determinations[0].verdict).toBe("INSUFFICIENT_EVIDENCE");
    expect(determinations[0].rationale.join(" ")).toMatch(/QUARANTINED|SOURCE_ASSERTION|not eligible/i);
  });

  it("SOURCE_ASSERTION alone cannot establish practical exploitability even after elevation", () => {
    const { store } = tmpStore();
    const { source, claim } = seedPracticalClaim(store, "fh2-sa", {
      elevate: true,
      independent: false,
    });
    expect(store.get().sources[source.id].trustClass).toBe("INTEGRITY_VERIFIED");
    const dim = store
      .get()
      .claims[claim.id].dimensions.find((d) => d.code === "DIM_PRACTICAL");
    expect(dim?.assertionKind).toBe("SOURCE_ASSERTION");
    const { determinations } = evaluateApplicability(store, {
      claimId: claim.id,
      targets: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
    });
    expect(determinations[0].verdict).toBe("INSUFFICIENT_EVIDENCE");
  });

  it("eligible verified path can still produce APPLICABLE", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, "fh2-ok", {
      elevate: true,
      independent: true,
    });
    const { determinations } = evaluateApplicability(store, {
      claimId: claim.id,
      targets: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
    });
    expect(determinations[0].verdict).toBe("APPLICABLE");
    expect(determinations[0].lifecycle).toBe("ACTIVE");
  });

  it("refuses independent practical mark under quarantined trust", () => {
    const { store } = tmpStore();
    const artifact = writeArt("fh2-refuse", { x: 1 });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "q",
      publishedAt: "2024-01-01",
      seed: "fh2-refuse-src",
    });
    const { claims } = extractClaims(store, source.id, [
      {
        title: "c",
        summary: "c",
        parameterSetIds: [CATALOG_SEEDS.ps512],
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        seed: "fh2-refuse-claim",
      },
    ]);
    const a = assessAttack(store, {
      claimId: claims[0].id,
      attackModelId: CATALOG_SEEDS.amClassicalConcrete,
      practical: {
        practicalExploitability: true,
        epistemicState: "INDEPENDENTLY_SUPPORTED",
        assertionKind: "INDEPENDENTLY_VERIFIED_FACT",
        rationale: "should be refused",
      },
    });
    expect(a.practicality.epistemicState).toBe("ASSERTED_UNVERIFIED");
    expect(
      a.refusedPromotions.some((p) => /SOURCE_ASSERTION alone cannot establish/i.test(p)),
    ).toBe(true);
  });
});

describe("CRI-ENGINEERING-04 — prior invariants remain", () => {
  it("parameter-specific: 512 claim vs 768 not APPLICABLE", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, "inv-param", {
      elevate: true,
      independent: true,
    });
    const { determinations } = evaluateApplicability(store, {
      claimId: claim.id,
      targets: [{ assetId: "a768", parameterSetId: CATALOG_SEEDS.ps768 }],
    });
    expect(determinations[0].verdict).not.toBe("APPLICABLE");
  });

  it("family blast-radius: family-only NOT_APPLICABLE", () => {
    const { store } = tmpStore();
    const { claim } = seedPracticalClaim(store, "inv-fam", {
      elevate: true,
      independent: true,
    });
    const { determinations } = evaluateApplicability(store, {
      claimId: claim.id,
      targets: [{ assetId: "fam", algorithmFamilyId: CATALOG_SEEDS.afMlKem }],
    });
    expect(determinations[0].matchQuality).toBe("FAMILY_ONLY");
    expect(determinations[0].verdict).toBe("NOT_APPLICABLE");
  });

  it("theory remains separate from practical", () => {
    const { store } = tmpStore();
    const artifact = writeArt("inv-theory", { t: 1 });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "t",
      publishedAt: "2024-01-01",
      seed: "inv-theory-src",
    });
    const { claims } = extractClaims(store, source.id, [
      {
        title: "asymp",
        summary: "asymp",
        parameterSetIds: [CATALOG_SEEDS.ps512],
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        seed: "inv-theory-claim",
        dimensions: [
          {
            code: "DIM_ASYMPTOTIC",
            epistemicState: "ASSERTED_UNVERIFIED",
            value: "qp",
          },
        ],
      },
    ]);
    const a = assessAttack(store, {
      claimId: claims[0].id,
      attackModelId: CATALOG_SEEDS.amClassicalAsymp,
      asymptotic: {
        asymptoticClass: "qp",
        epistemicState: "ASSERTED_UNVERIFIED",
      },
    });
    expect(a.practicality.practicalExploitability).toBeNull();
    const { determinations } = evaluateApplicability(store, {
      claimId: claims[0].id,
      targets: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
    });
    expect(determinations[0].verdict).toBe("PARTIALLY_APPLICABLE");
  });

  it("contradictions and retractions still work", () => {
    const { store } = tmpStore();
    const a1 = writeArt("inv-c1", { a: 1 });
    const a2 = writeArt("inv-c2", { b: 2 });
    const s1 = ingestResearchSource(store, REPO, {
      artifactPath: a1,
      title: "a",
      publishedAt: "2024-01-01",
      seed: "inv-c-s1",
    });
    const s2 = ingestResearchSource(store, REPO, {
      artifactPath: a2,
      title: "b",
      publishedAt: "2024-01-01",
      seed: "inv-c-s2",
    });
    const { claims } = extractClaims(store, s1.source.id, [
      {
        title: "c",
        summary: "c",
        parameterSetIds: [CATALOG_SEEDS.ps512],
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        seed: "inv-c-claim",
      },
    ]);
    addContradictionEvidence(store, {
      sourceId: s2.source.id,
      claimId: claims[0].id,
      summary: "dispute",
      seed: "inv-c-ev",
    });
    const { determinations } = evaluateApplicability(store, {
      claimId: claims[0].id,
      targets: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
    });
    expect(determinations[0].verdict).toBe("CONFLICTING_EVIDENCE");

    const { claim, source } = seedPracticalClaim(store, "inv-ret", {
      elevate: true,
      independent: true,
    });
    const before = evaluateApplicability(store, {
      claimId: claim.id,
      targets: [{ assetId: "r", parameterSetId: CATALOG_SEEDS.ps512 }],
    });
    retractSource(store, source.id, "retract");
    expect(store.get().applicability[before.determinations[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
  });

  it("CIRG assertions remain SOURCE_ASSERTION / non-APPLICABLE", async () => {
    const { runCirgAnthropicEndToEnd } = await import("../../../cri");
    const result = runCirgAnthropicEndToEnd({
      storeRoot: mkdtempSync(path.join(tmpdir(), "cirg-trust-")),
      repoRoot: REPO,
    });
    expect(result.source.trustClass).toBe("QUARANTINED");
    expect(
      result.claims.every((c) =>
        c.dimensions.every((d) => d.assertionKind === "SOURCE_ASSERTION"),
      ),
    ).toBe(true);
    expect(result.applicability.every((d) => d.verdict !== "APPLICABLE")).toBe(
      true,
    );
  });
});

// silence unused import if tree-shaken
void contentSha256;
