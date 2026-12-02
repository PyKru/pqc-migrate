/**
 * CRI-ENGINEERING-10 — multi-asset impact analysis + adversarial scenarios.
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
  IMPACT_EVIDENCE_REQUIREMENTS,
  addContradictionEvidence,
  analyzeResearchToAssetImpact,
  createCriStore,
  elevateSourceTrust,
  extractClaims,
  handleIntegrityFailure,
  ingestResearchSource,
  invalidateImpactRecordsForClaims,
  loadImpactInventoryFixture,
  mapToImpactOutcome,
  recordAttackResourceAssumptions,
  retractSource,
  runResearchToAssetImpactDemo,
  supersedeParameterSet,
  tamperStoredArtifact,
  registerParameterSet,
  CriResearchStore,
} from "../../../cri";
import { withLabIrInt01Override } from "./lab-ir-int-01-override";

const REPO = path.resolve(__dirname, "../../..");
const ARTIFACT_DIR = path.join(REPO, ".cri-store", "eng10-artifacts");

afterAll(() => {
  if (existsSync(ARTIFACT_DIR)) {
    rmSync(ARTIFACT_DIR, { recursive: true, force: true });
  }
});

function tmpStore() {
  const dir = mkdtempSync(path.join(tmpdir(), "cri-eng10-"));
  const store = createCriStore(dir, { seedCatalog: true });
  return { dir, store };
}

function writeArtifact(name: string, body: unknown): string {
  mkdirSync(ARTIFACT_DIR, { recursive: true });
  const rel = path.join(".cri-store", "eng10-artifacts", `${name}.json`);
  writeFileSync(path.join(REPO, rel), JSON.stringify(body, null, 2));
  return rel;
}

function seedModuleLweClaim(
  store: CriResearchStore,
  opts?: { seed?: string; paramIds?: string[] },
) {
  const artifact = writeArtifact(opts?.seed ?? "mlwe", {
    title: "Module-LWE subset",
    body: "ML-KEM-512 only",
  });
  const { source } = ingestResearchSource(store, REPO, {
    artifactPath: artifact,
    title: "Module-LWE subset",
    publishedAt: "2024-01-01",
    seed: `${opts?.seed ?? "mlwe"}-src`,
  });
  const { claims } = extractClaims(store, source.id, [
    {
      title: "ML-KEM-512 asymptotic",
      summary: "Subset only — theoretical",
      algorithmFamilyId: CATALOG_SEEDS.afMlKem,
      problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
      parameterSetIds: opts?.paramIds ?? [CATALOG_SEEDS.ps512],
      attackModelId: CATALOG_SEEDS.amClassicalAsymp,
      seed: `${opts?.seed ?? "mlwe"}-claim`,
      dimensions: [
        {
          code: "DIM_MATHEMATICAL_RESULT",
          epistemicState: "ASSERTED_UNVERIFIED",
          assertionKind: "SOURCE_ASSERTION",
          value: "asymptotic distinguisher",
        },
        {
          code: "DIM_ASYMPTOTIC",
          epistemicState: "ASSERTED_UNVERIFIED",
          value: "asymptotic",
        },
      ],
    },
  ]);
  return { source, claim: claims[0] };
}

describe("mapToImpactOutcome evidence requirements", () => {
  it("defines requirements for every outcome", () => {
    const outcomes = Object.keys(IMPACT_EVIDENCE_REQUIREMENTS);
    expect(outcomes).toEqual(
      expect.arrayContaining([
        "CONFIRMED_APPLICABILITY",
        "POTENTIAL_APPLICABILITY",
        "NOT_APPLICABLE",
        "INSUFFICIENT_EVIDENCE",
        "CONFLICTING_EVIDENCE",
        "QUARANTINED_EVIDENCE",
      ]),
    );
    expect(outcomes).toHaveLength(6);
  });

  it("maps PARTIALLY_APPLICABLE → POTENTIAL and never equates to confirmed vuln", () => {
    const r = mapToImpactOutcome({
      verdict: "PARTIALLY_APPLICABLE",
      sourceTrust: "REVIEW_ATTESTED",
      supportingEvidenceTrust: ["REVIEW_ATTESTED"],
      structureBlocksTrusted: false,
    });
    expect(r.outcome).toBe("POTENTIAL_APPLICABILITY");
    expect(r.notes.some((n) => /not a confirmed vulnerability/i.test(n))).toBe(
      true,
    );
  });

  it("maps quarantined trust to QUARANTINED_EVIDENCE", () => {
    const r = mapToImpactOutcome({
      verdict: "PARTIALLY_APPLICABLE",
      sourceTrust: "QUARANTINED",
      supportingEvidenceTrust: ["QUARANTINED"],
      structureBlocksTrusted: false,
    });
    expect(r.outcome).toBe("QUARANTINED_EVIDENCE");
  });

  it("maps CONFLICTING_EVIDENCE before quarantine", () => {
    const r = mapToImpactOutcome({
      verdict: "CONFLICTING_EVIDENCE",
      sourceTrust: "QUARANTINED",
      supportingEvidenceTrust: ["QUARANTINED"],
      structureBlocksTrusted: false,
    });
    expect(r.outcome).toBe("CONFLICTING_EVIDENCE");
  });
});

describe("multi-asset applicability engine", () => {
  it("evaluates one claim against related and unrelated algorithms", () => {
    const { store } = tmpStore();
    const { claim, source } = seedModuleLweClaim(store, { seed: "multi-alg" });
    elevateSourceTrust(store, {
      sourceId: source.id,
      trustClass: "REVIEW_ATTESTED",
      rationale: "test elevation",
      acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
    });
    const inventory = [
      {
        assetId: "a512",
        parameterSetId: CATALOG_SEEDS.ps512,
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
      },
      {
        assetId: "a768",
        parameterSetId: CATALOG_SEEDS.ps768,
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
      },
      {
        assetId: "a-mldsa",
        parameterSetId: CATALOG_SEEDS.psMlDsa44,
        algorithmFamilyId: CATALOG_SEEDS.afMlDsa,
      },
      {
        assetId: "a-unrelated",
        assetLabel: "RSA legacy",
      },
    ];
    const { records, run } = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory,
      seed: "multi-alg-run",
    });
    expect(records).toHaveLength(4);
    const by = Object.fromEntries(records.map((r) => [r.assetId, r]));
    expect(by.a512.outcome).toBe("POTENTIAL_APPLICABILITY");
    expect(by.a512.explanation.matchQuality).toBe("EXACT");
    expect(by.a768.outcome).toBe("POTENTIAL_APPLICABILITY");
    expect(by.a768.explanation.matchQuality).toBe("PARTIAL_PARAMS");
    expect(by["a-mldsa"].outcome).toBe("NOT_APPLICABLE");
    // No algorithm/parameter metadata → UNKNOWN match → insufficient, not silent NA
    expect(by["a-unrelated"].outcome).toBe("INSUFFICIENT_EVIDENCE");
    expect(
      by.a512.explanation.exclusionReasons.some((e) =>
        /Taxonomy proximity/i.test(e),
      ),
    ).toBe(true);
    expect(run.outcomesSummary.POTENTIAL_APPLICABILITY).toBe(2);
    expect(run.outcomesSummary.NOT_APPLICABLE).toBe(1);
    expect(run.outcomesSummary.INSUFFICIENT_EVIDENCE).toBe(1);
  });

  it("subset-specific attack does not affect unrelated parameter sets as confirmed", () => {
    const { store } = tmpStore();
    const { claim, source } = seedModuleLweClaim(store, { seed: "subset" });
    elevateSourceTrust(store, {
      sourceId: source.id,
      trustClass: "REVIEW_ATTESTED",
      rationale: "test",
      acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
    });
    const { records } = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [
        { assetId: "exact", parameterSetId: CATALOG_SEEDS.ps512 },
        { assetId: "other", parameterSetId: CATALOG_SEEDS.ps1024 },
      ],
      seed: "subset-run",
    });
    const by = Object.fromEntries(records.map((r) => [r.assetId, r]));
    expect(by.exact.outcome).not.toBe("CONFIRMED_APPLICABILITY");
    expect(by.other.outcome).not.toBe("CONFIRMED_APPLICABILITY");
    expect(by.other.explanation.matchQuality).toBe("PARTIAL_PARAMS");
  });

  it("theoretical improvement with no practical applicability stays POTENTIAL/not confirmed", () => {
    const { store } = tmpStore();
    const { claim, source } = seedModuleLweClaim(store, { seed: "theory" });
    elevateSourceTrust(store, {
      sourceId: source.id,
      trustClass: "REVIEW_ATTESTED",
      rationale: "test",
      acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
    });
    const { records } = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [
        { assetId: "exact", parameterSetId: CATALOG_SEEDS.ps512 },
      ],
      seed: "theory-run",
    });
    expect(records[0].outcome).toBe("POTENTIAL_APPLICABILITY");
    expect(records[0].explanation.underlyingApplicabilityVerdict).toBe(
      "PARTIALLY_APPLICABLE",
    );
  });

  it("missing inventory parameters → INSUFFICIENT_EVIDENCE or NOT_APPLICABLE", () => {
    const { store } = tmpStore();
    const { claim, source } = seedModuleLweClaim(store, { seed: "missing" });
    elevateSourceTrust(store, {
      sourceId: source.id,
      trustClass: "REVIEW_ATTESTED",
      rationale: "test",
      acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
    });
    const { records } = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [
        { assetId: "no-params", assetLabel: "unknown" },
        {
          assetId: "family-only",
          algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        },
      ],
      seed: "missing-run",
    });
    const by = Object.fromEntries(records.map((r) => [r.assetId, r]));
    expect(by["no-params"].outcome).toBe("INSUFFICIENT_EVIDENCE");
    expect(by["family-only"].outcome).toBe("NOT_APPLICABLE");
  });
});

describe("adversarial evidence / integrity", () => {
  it("conflicting research claims → CONFLICTING_EVIDENCE", () => {
    const { store } = tmpStore();
    const { claim, source } = seedModuleLweClaim(store, { seed: "conflict" });
    elevateSourceTrust(store, {
      sourceId: source.id,
      trustClass: "REVIEW_ATTESTED",
      rationale: "test",
      acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
    });
    addContradictionEvidence(store, {
      sourceId: source.id,
      claimId: claim.id,
      summary: "Independent note contradicts subset claim",
      seed: "conflict-ev",
    });
    const { records } = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "conflict-run",
    });
    expect(records[0].outcome).toBe("CONFLICTING_EVIDENCE");
    expect(records[0].explanation.contradictoryEvidence.length).toBeGreaterThan(
      0,
    );
  });

  it("retracted evidence invalidates prior impact and blocks reassessment until new run", () => {
    const { store } = tmpStore();
    const { claim, source } = seedModuleLweClaim(store, { seed: "retract" });
    elevateSourceTrust(store, {
      sourceId: source.id,
      trustClass: "REVIEW_ATTESTED",
      rationale: "test",
      acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
    });
    const first = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "retract-run-1",
    });
    expect(first.records[0].lifecycle).toBe("ACTIVE");
    retractSource(store, source.id, "Source retracted for ENG-10 adversarial");
    const snap = store.get();
    expect(snap.impactRecords[first.records[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
    expect(snap.impactRuns[first.run.id].lifecycle).toBe("SUPERSEDED");
    // Historical record retained
    expect(snap.impactRecords[first.records[0].id].invalidationReason).toMatch(
      /Retract/i,
    );
  });

  it("quarantined evidence → QUARANTINED_EVIDENCE (no elevate)", () => {
    const { store } = tmpStore();
    const { claim } = seedModuleLweClaim(store, { seed: "quarantine" });
    const { records } = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "quarantine-run",
    });
    expect(records[0].outcome).toBe("QUARANTINED_EVIDENCE");
  });

  it("tampered source evidence invalidates impact", () => {
    const { store } = tmpStore();
    const { claim, source } = seedModuleLweClaim(store, { seed: "tamper" });
    withLabIrInt01Override(() => {
      elevateSourceTrust(store, {
        sourceId: source.id,
        trustClass: "INTEGRITY_VERIFIED",
        rationale: "test",
        acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
      });
    });
    const first = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "tamper-run",
    });
    expect(first.records[0].lifecycle).toBe("ACTIVE");
    tamperStoredArtifact(store, source.id);
    handleIntegrityFailure(store, source.id, "Tampered artifact detected");
    expect(store.get().impactRecords[first.records[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
  });

  it("asset parameter supersession invalidates impact tied to old params", () => {
    const { store } = tmpStore();
    const { claim, source } = seedModuleLweClaim(store, { seed: "paramchg" });
    elevateSourceTrust(store, {
      sourceId: source.id,
      trustClass: "REVIEW_ATTESTED",
      rationale: "test",
      acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
    });
    const first = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "paramchg-run",
    });
    const newPs = registerParameterSet(store, {
      algorithmFamilyId: CATALOG_SEEDS.afMlKem,
      problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
      publishedName: "ML-KEM-512-rev2",
      structureClass: "STRUCTURED_LATTICE",
      ringDegree: 256,
      moduleRank: 2,
      modulusQ: "3329",
      seed: "ps-512-rev2",
    });
    supersedeParameterSet(
      store,
      CATALOG_SEEDS.ps512,
      newPs.id,
      "Parameter set revised — prior impact stale",
    );
    expect(store.get().impactRecords[first.records[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
  });

  it("resource estimate with incompatible assumptions is recorded; impact can be invalidated on change", () => {
    const { store } = tmpStore();
    const { claim, source } = seedModuleLweClaim(store, { seed: "resource" });
    elevateSourceTrust(store, {
      sourceId: source.id,
      trustClass: "REVIEW_ATTESTED",
      rationale: "test",
      acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
    });
    recordAttackResourceAssumptions(store, {
      claimId: claim.id,
      attackModelId: CATALOG_SEEDS.amClassicalConcrete,
      executionModel: "CLASSICAL",
      hardwareArchitecture: "classical-CPU",
      parallelizationModel: "EMBARRASSINGLY_PARALLEL",
      circuitModel: "NOT_APPLICABLE",
      time: { value: "1e12", unit: "gate-ops" },
      seed: "ras-1",
    });
    const first = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "resource-run",
    });
    expect(first.records[0].explanation.resourceAssumptionIds.length).toBeGreaterThan(
      0,
    );
    // Change resource assumptions for same claim+model → invalidates impact
    recordAttackResourceAssumptions(store, {
      claimId: claim.id,
      attackModelId: CATALOG_SEEDS.amClassicalConcrete,
      executionModel: "CLASSICAL",
      hardwareArchitecture: "classical-CPU",
      parallelizationModel: "SERIAL",
      circuitModel: "NOT_APPLICABLE",
      time: { value: "1e18", unit: "gate-ops" },
      seed: "ras-2",
    });
    expect(store.get().impactRecords[first.records[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
  });
});

describe("determinism, explanations, dependency invalidation", () => {
  it("repeated deterministic assessments produce identical fingerprints", () => {
    const { store: s1 } = tmpStore();
    const { store: s2 } = tmpStore();
    const a = seedModuleLweClaim(s1, { seed: "det" });
    const b = seedModuleLweClaim(s2, { seed: "det" });
    elevateSourceTrust(s1, {
      sourceId: a.source.id,
      trustClass: "REVIEW_ATTESTED",
      rationale: "test",
      acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
    });
    elevateSourceTrust(s2, {
      sourceId: b.source.id,
      trustClass: "REVIEW_ATTESTED",
      rationale: "test",
      acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
    });
    const inv = [
      { assetId: "a512", parameterSetId: CATALOG_SEEDS.ps512 },
      { assetId: "a768", parameterSetId: CATALOG_SEEDS.ps768 },
    ];
    const r1 = analyzeResearchToAssetImpact(s1, {
      claimIds: [a.claim.id],
      inventory: inv,
      seed: "det-run",
    });
    const r2 = analyzeResearchToAssetImpact(s2, {
      claimIds: [b.claim.id],
      inventory: inv,
      seed: "det-run",
    });
    expect(r1.run.deterministicFingerprint).toBe(r2.run.deterministicFingerprint);
    expect(r1.records.map((r) => r.outcome)).toEqual(
      r2.records.map((r) => r.outcome),
    );
  });

  it("every record explains claim, source, params, attack model, and inclusion/exclusion", () => {
    const { store } = tmpStore();
    const { claim, source } = seedModuleLweClaim(store, { seed: "explain" });
    elevateSourceTrust(store, {
      sourceId: source.id,
      trustClass: "REVIEW_ATTESTED",
      rationale: "test",
      acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
    });
    const { records } = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [
        { assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 },
        { assetId: "b", algorithmFamilyId: CATALOG_SEEDS.afMlKem },
      ],
      seed: "explain-run",
    });
    for (const rec of records) {
      expect(rec.explanation.claimId).toBe(claim.id);
      expect(rec.explanation.sourceId).toBe(source.id);
      expect(rec.explanation.evidenceRequirementsNote.length).toBeGreaterThan(0);
      expect(
        rec.explanation.inclusionReasons.length +
          rec.explanation.exclusionReasons.length,
      ).toBeGreaterThan(0);
      expect(rec.explanation.attackModelId).toBe(CATALOG_SEEDS.amClassicalAsymp);
    }
  });

  it("invalidateImpactRecordsForClaims preserves history", () => {
    const { store } = tmpStore();
    const { claim, source } = seedModuleLweClaim(store, { seed: "inv" });
    elevateSourceTrust(store, {
      sourceId: source.id,
      trustClass: "REVIEW_ATTESTED",
      rationale: "test",
      acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
    });
    const first = analyzeResearchToAssetImpact(store, {
      claimIds: [claim.id],
      inventory: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
      seed: "inv-run",
    });
    const ids = invalidateImpactRecordsForClaims(
      store,
      [claim.id],
      "Manual reassessment trigger",
    );
    expect(ids).toContain(first.records[0].id);
    expect(store.get().impactRecords[first.records[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
    // Record still present (historical)
    expect(store.get().impactRecords[first.records[0].id]).toBeTruthy();
  });
});

describe("end-to-end research→asset demo + performance", () => {
  it("runs demo against 12-asset inventory fixture with machine-readable outcomes", () => {
    const storeRoot = mkdtempSync(path.join(tmpdir(), "cri-eng10-demo-"));
    const result = runResearchToAssetImpactDemo({
      storeRoot,
      repoRoot: REPO,
      elevateTrust: true,
      seed: "demo-e2e",
    });
    expect(result.status).toBe(
      "CRI_RESEARCH_TO_ASSET_IMPACT_IMPLEMENTED_PENDING_REVIEW",
    );
    expect(result.inventorySize).toBe(12);
    expect(result.impact.records.length).toBe(12);
    expect(result.impact.run.inventorySize).toBe(12);
    expect(result.impact.run.deterministicFingerprint).toMatch(/^[a-f0-9]{64}$/);

    const by = result.outcomesByAsset;
    expect(by["inv-mlkem-512-edge"].outcome).toBe("POTENTIAL_APPLICABILITY");
    expect(by["inv-mlkem-512-edge"].matchQuality).toBe("EXACT");
    expect(by["inv-mlkem-768-api"].matchQuality).toBe("PARTIAL_PARAMS");
    expect(by["inv-mldsa-44-code-sign"].outcome).toBe("NOT_APPLICABLE");
    expect(by["inv-family-only-mlkem"].outcome).toBe("NOT_APPLICABLE");
    expect(by["inv-missing-params"].outcome).toBe("INSUFFICIENT_EVIDENCE");
    expect(by["inv-rsa-2048-legacy"].outcome).toBe("INSUFFICIENT_EVIDENCE");

    // No confirmed vuln from theoretical claim
    expect(
      Object.values(by).every((o) => o.outcome !== "CONFIRMED_APPLICABILITY"),
    ).toBe(true);

    expect(result.performance.inventorySize).toBe(12);
    expect(result.performance.durationMs).toBeGreaterThanOrEqual(0);
    // Documented performance bound for n=12: should complete well under 5s in CI
    expect(result.performance.durationMs).toBeLessThan(5000);
  });

  it("loads inventory fixture with provenance", () => {
    const assets = loadImpactInventoryFixture(REPO);
    expect(assets).toHaveLength(12);
    expect(assets[0].inventoryProvenance).toMatch(/^fixture:/);
  });
});
