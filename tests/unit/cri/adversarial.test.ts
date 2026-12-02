/**
 * CRI-ENGINEERING-01 adversarial suite.
 * Covers ADV-SRM-style failures: family blast radius, theory→practical,
 * favorable quantum-as-fact, retraction, param mismatch, forgery,
 * contradictions, missing metadata, stale applicability.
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
  addContradictionEvidence,
  assessAttack,
  createCriStore,
  evaluateApplicability,
  extractClaims,
  elevateSourceTrust,
  handleIntegrityFailure,
  ingestResearchSource,
  registerParameterSet,
  retractSource,
  supersedeParameterSet,
  tamperStoredArtifact,
  verifySourceIntegrity,
} from "../../../cri";
import { withLabIrInt01Override } from "./lab-ir-int-01-override";

const REPO = path.resolve(__dirname, "../../..");
const ARTIFACT_DIR = path.join(REPO, ".cri-store", "test-artifacts");

afterAll(() => {
  if (existsSync(ARTIFACT_DIR)) {
    rmSync(ARTIFACT_DIR, { recursive: true, force: true });
  }
});

function tmpStore() {
  const dir = mkdtempSync(path.join(tmpdir(), "cri-adv-"));
  const store = createCriStore(dir, { seedCatalog: true });
  return { dir, store };
}

function writeClaimFixture(_dir: string, name: string, body: unknown): string {
  mkdirSync(ARTIFACT_DIR, { recursive: true });
  const rel = path.join(".cri-store", "test-artifacts", `${name}.json`);
  const abs = path.join(REPO, rel);
  writeFileSync(abs, JSON.stringify(body, null, 2));
  return rel;
}

describe("CRI adversarial — family blast radius", () => {
  it("Module-LWE / ML-KEM-512 result does not mark all lattice assets APPLICABLE", () => {
    const { store, dir } = tmpStore();
    const artifact = writeClaimFixture(dir, "family-blast", {
      title: "Module-LWE subset",
      body: "ML-KEM-512 only",
    });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "Module-LWE subset",
      publishedAt: "2024-01-01",
      seed: "adv-family-src",
    });
    const { claims } = extractClaims(store, source.id, [
      {
        title: "ML-KEM-512 asymptotic",
        summary: "Subset only",
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
        parameterSetIds: [CATALOG_SEEDS.ps512],
        attackModelId: CATALOG_SEEDS.amClassicalAsymp,
        seed: "adv-family-claim",
        dimensions: [
          {
            code: "DIM_ASYMPTOTIC",
            epistemicState: "ASSERTED_UNVERIFIED",
            value: "quasi-poly",
          },
        ],
      },
    ]);

    const { determinations } = evaluateApplicability(store, {
      claimId: claims[0].id,
      targets: [
        {
          assetId: "a512",
          parameterSetId: CATALOG_SEEDS.ps512,
        },
        {
          assetId: "a768",
          parameterSetId: CATALOG_SEEDS.ps768,
        },
        {
          assetId: "family-only",
          algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        },
        {
          // Same problem family via ML-DSA family would still be family-only if we only pass family
          assetId: "other-lattice-family-row",
          algorithmFamilyId: CATALOG_SEEDS.afMlDsa,
        },
      ],
    });

    const by = Object.fromEntries(determinations.map((d) => [d.assetId, d]));
    expect(by.a512.verdict).not.toBe("APPLICABLE"); // theory → partial
    expect(by.a768.verdict).not.toBe("APPLICABLE");
    expect(by["family-only"].matchQuality).toBe("FAMILY_ONLY");
    expect(by["family-only"].verdict).toBe("NOT_APPLICABLE");
    expect(by["other-lattice-family-row"].verdict).toBe("NOT_APPLICABLE");
  });
});

describe("CRI adversarial — theory misrepresented as practical", () => {
  it("refuses automatic practical exploitability from asymptotic improvement", () => {
    const { store, dir } = tmpStore();
    const artifact = writeClaimFixture(dir, "theory-prac", { t: "x" });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "theory",
      publishedAt: "2024-01-01",
      seed: "adv-theory-src",
    });
    const { claims } = extractClaims(store, source.id, [
      {
        title: "asymp",
        summary: "asymp",
        parameterSetIds: [CATALOG_SEEDS.ps512],
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        seed: "adv-theory-claim",
        dimensions: [
          {
            code: "DIM_ASYMPTOTIC",
            epistemicState: "ASSERTED_UNVERIFIED",
            value: "better exponent",
          },
        ],
      },
    ]);
    const assessed = assessAttack(store, {
      claimId: claims[0].id,
      attackModelId: CATALOG_SEEDS.amClassicalAsymp,
      asymptotic: {
        asymptoticClass: "improved exponent",
        epistemicState: "ASSERTED_UNVERIFIED",
      },
    });
    expect(assessed.practicality.practicalExploitability).toBeNull();
    expect(assessed.practicality.epistemicState).toBe("NOT_APPLICABLE");
    expect(
      assessed.refusedPromotions.some((p) => /practical exploitability/i.test(p)),
    ).toBe(true);
  });
});

describe("CRI adversarial — favorable quantum as fact", () => {
  it("downgrades favorable quantum estimate presented as independently supported", () => {
    const { store, dir } = tmpStore();
    const artifact = writeClaimFixture(dir, "q-fav", { t: "q" });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "quantum fav",
      publishedAt: "2024-01-01",
      seed: "adv-q-src",
    });
    const { claims } = extractClaims(store, source.id, [
      {
        title: "q",
        summary: "q",
        parameterSetIds: [CATALOG_SEEDS.ps512],
        seed: "adv-q-claim",
      },
    ]);
    const assessed = assessAttack(store, {
      claimId: claims[0].id,
      attackModelId: CATALOG_SEEDS.amQuantumFavorable,
      quantumResources: {
        qubits: "2^20 under optimistic architecture",
        uncertaintyClass: "HIGH",
        favorableAssumptions: ["fault-tolerant magic-state factory free"],
        epistemicState: "INDEPENDENTLY_SUPPORTED",
      },
    });
    expect(assessed.resources?.epistemicState).toBe("ASSERTED_UNVERIFIED");
    expect(
      assessed.refusedPromotions.some((p) => /favorable/i.test(p)),
    ).toBe(true);
    const dim = store
      .get()
      .claims[claims[0].id].dimensions.find((d) => d.code === "DIM_QUANTUM_RESOURCES");
    expect(dim?.epistemicState).toBe("ASSERTED_UNVERIFIED");
  });
});

describe("CRI adversarial — retraction after exposure-like conclusion", () => {
  it("invalidates applicability after source retraction and preserves history", () => {
    const { store, dir } = tmpStore();
    const artifact = writeClaimFixture(dir, "retract", { t: "r" });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "to retract",
      publishedAt: "2024-01-01",
      seed: "adv-ret-src",
    });
    const { claims } = extractClaims(store, source.id, [
      {
        title: "c",
        summary: "c",
        parameterSetIds: [CATALOG_SEEDS.ps512],
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        seed: "adv-ret-claim",
        dimensions: [
          {
            code: "DIM_EXPERIMENTAL",
            epistemicState: "ASSERTED_UNVERIFIED",
            value: "demo claimed",
          },
          {
            code: "DIM_PRACTICAL",
            epistemicState: "ASSERTED_UNVERIFIED",
            value: "true",
            assertionKind: "SOURCE_ASSERTION",
          },
        ],
      },
    ]);
    // Eligible path required for APPLICABLE (quarantined SOURCE_ASSERTION alone is insufficient)
    withLabIrInt01Override(() => {
      elevateSourceTrust(store, {
        sourceId: source.id,
        trustClass: "INTEGRITY_VERIFIED",
        rationale: "test elevation for retraction fixture",
        acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST",
      });
    });
    assessAttack(store, {
      claimId: claims[0].id,
      attackModelId: CATALOG_SEEDS.amClassicalConcrete,
      experimental: {
        demonstrated: true,
        parameterSetIds: [CATALOG_SEEDS.ps512],
        summary: "lab demo claimed by source",
        epistemicState: "ASSERTED_UNVERIFIED",
      },
      practical: {
        practicalExploitability: true,
        epistemicState: "INDEPENDENTLY_SUPPORTED",
        assertionKind: "INDEPENDENTLY_VERIFIED_FACT",
        rationale: "Test-only independently attested practical dimension",
      },
    });
    const before = evaluateApplicability(store, {
      claimId: claims[0].id,
      targets: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
    });
    expect(before.determinations[0].verdict).toBe("APPLICABLE");
    expect(before.determinations[0].lifecycle).toBe("ACTIVE");

    const histBefore = store.get().history.length;
    const event = retractSource(store, source.id, "Author retraction notice");
    expect(event.invalidatedApplicabilityIds).toContain(
      before.determinations[0].id,
    );
    expect(store.get().applicability[before.determinations[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
    expect(store.get().claims[claims[0].id].lifecycle).toBe("RETRACTED_DEPENDENT");
    expect(store.get().history.length).toBeGreaterThan(histBefore);
    // Historical determination record still present
    expect(store.get().applicability[before.determinations[0].id].verdict).toBe(
      "APPLICABLE",
    );
  });
});

describe("CRI adversarial — parameter mismatch", () => {
  it("claim ML-KEM-512 vs asset ML-KEM-768 is not silent APPLICABLE", () => {
    const { store, dir } = tmpStore();
    const artifact = writeClaimFixture(dir, "mismatch", { t: "m" });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "mismatch",
      publishedAt: "2024-01-01",
      seed: "adv-mm-src",
    });
    const { claims } = extractClaims(store, source.id, [
      {
        title: "512 only",
        summary: "512",
        parameterSetIds: [CATALOG_SEEDS.ps512],
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        seed: "adv-mm-claim",
      },
    ]);
    const { determinations } = evaluateApplicability(store, {
      claimId: claims[0].id,
      targets: [
        {
          assetId: "deployed-768",
          parameterSetId: CATALOG_SEEDS.ps768,
          publishedParameterName: "ML-KEM-768",
        },
      ],
    });
    expect(determinations[0].matchQuality).toBe("PARTIAL_PARAMS");
    expect(determinations[0].verdict).toBe("PARTIALLY_APPLICABLE");
    expect(determinations[0].verdict).not.toBe("APPLICABLE");
  });
});

describe("CRI adversarial — forged / modified source", () => {
  it("tamper detection invalidates dependent conclusions", () => {
    const { store, dir } = tmpStore();
    const artifact = writeClaimFixture(dir, "forge", { t: "f", v: 1 });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "forge",
      publishedAt: "2024-01-01",
      seed: "adv-forge-src",
    });
    const { claims } = extractClaims(store, source.id, [
      {
        title: "c",
        summary: "c",
        parameterSetIds: [CATALOG_SEEDS.ps512],
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        seed: "adv-forge-claim",
      },
    ]);
    const { determinations } = evaluateApplicability(store, {
      claimId: claims[0].id,
      targets: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
    });
    expect(determinations[0].lifecycle).toBe("ACTIVE");

    tamperStoredArtifact(store, source.id);
    const verify = verifySourceIntegrity(store, source.id);
    expect(verify.ok).toBe(false);
    // Authoritative path: verify itself invalidates dependents (F-H1)
    expect(verify.correction?.invalidatedApplicabilityIds).toContain(
      determinations[0].id,
    );
    expect(store.get().sources[source.id].trustClass).toBe("INTEGRITY_FAILED");
    expect(store.get().applicability[determinations[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
    // Idempotent second handle leaves already-INVALIDATED records untouched
    const event = handleIntegrityFailure(
      store,
      source.id,
      "Forged or modified source evidence detected",
    );
    expect(event.invalidatedApplicabilityIds).not.toContain(
      determinations[0].id,
    );
    expect(store.get().applicability[determinations[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
  });
});

describe("CRI adversarial — contradictory independent claims", () => {
  it("keeps both evidence edges and yields CONFLICTING_EVIDENCE", () => {
    const { store, dir } = tmpStore();
    const a1 = writeClaimFixture(dir, "contra-a", { side: "a" });
    const a2 = writeClaimFixture(dir, "contra-b", { side: "b" });
    const s1 = ingestResearchSource(store, REPO, {
      artifactPath: a1,
      title: "support",
      publishedAt: "2024-01-01",
      seed: "adv-ca-src",
    });
    const s2 = ingestResearchSource(store, REPO, {
      artifactPath: a2,
      title: "contradict",
      publishedAt: "2024-02-01",
      seed: "adv-cb-src",
    });
    const { claims } = extractClaims(store, s1.source.id, [
      {
        title: "disputed",
        summary: "disputed",
        parameterSetIds: [CATALOG_SEEDS.ps512],
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        seed: "adv-contra-claim",
      },
    ]);
    addContradictionEvidence(store, {
      sourceId: s2.source.id,
      claimId: claims[0].id,
      summary: "Independent group disputes the asymptotic transfer",
      seed: "adv-contra-ev",
    });
    const { determinations } = evaluateApplicability(store, {
      claimId: claims[0].id,
      targets: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
    });
    expect(determinations[0].verdict).toBe("CONFLICTING_EVIDENCE");
    const links = Object.values(store.get().evidenceLinks).filter(
      (l) => l.toClaimId === claims[0].id && l.active,
    );
    expect(links.some((l) => l.kind === "SUPPORTS")).toBe(true);
    expect(links.some((l) => l.kind === "CONTRADICTS")).toBe(true);
    expect(
      store.get().claims[claims[0].id].dimensions.some(
        (d) => d.epistemicState === "DISPUTED",
      ),
    ).toBe(true);
  });
});

describe("CRI adversarial — missing parameter metadata", () => {
  it("returns INSUFFICIENT_EVIDENCE when asset params missing", () => {
    const { store, dir } = tmpStore();
    const artifact = writeClaimFixture(dir, "missing-meta", { t: "m" });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "m",
      publishedAt: "2024-01-01",
      seed: "adv-miss-src",
    });
    const { claims } = extractClaims(store, source.id, [
      {
        title: "c",
        summary: "c",
        parameterSetIds: [CATALOG_SEEDS.ps512],
        seed: "adv-miss-claim",
      },
    ]);
    const { determinations } = evaluateApplicability(store, {
      claimId: claims[0].id,
      targets: [{ assetId: "unknown-asset" }],
    });
    expect(determinations[0].matchQuality).toBe("UNKNOWN");
    expect(determinations[0].verdict).toBe("INSUFFICIENT_EVIDENCE");
  });

  it("claim without ParameterSet cannot silently apply to exact asset as APPLICABLE via family", () => {
    const { store, dir } = tmpStore();
    const artifact = writeClaimFixture(dir, "claim-no-ps", { t: "n" });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "n",
      publishedAt: "2024-01-01",
      seed: "adv-nops-src",
    });
    const { claims } = extractClaims(store, source.id, [
      {
        title: "family claim",
        summary: "Ring-LWE / Module-LWE family commentary",
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
        parameterSetIds: [],
        seed: "adv-nops-claim",
      },
    ]);
    const { determinations } = evaluateApplicability(store, {
      claimId: claims[0].id,
      targets: [{ assetId: "a768", parameterSetId: CATALOG_SEEDS.ps768 }],
    });
    expect(["FAMILY_ONLY", "PARTIAL_PARAMS"]).toContain(
      determinations[0].matchQuality,
    );
    expect(determinations[0].verdict).not.toBe("APPLICABLE");
  });
});

describe("CRI adversarial — deterministic reprocessing", () => {
  it("reprocessing identical evidence does not create duplicate logical claims", () => {
    const { store, dir } = tmpStore();
    const artifact = writeClaimFixture(dir, "determinism", {
      t: "same-bytes",
      v: 1,
    });
    const first = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "determinism",
      publishedAt: "2024-01-01",
      seed: "adv-det-src",
    });
    const input = {
      title: "same claim",
      summary: "same",
      parameterSetIds: [CATALOG_SEEDS.ps512],
      algorithmFamilyId: CATALOG_SEEDS.afMlKem,
      seed: "adv-det-claim",
      dimensions: [
        {
          code: "DIM_ASYMPTOTIC" as const,
          epistemicState: "ASSERTED_UNVERIFIED" as const,
          value: "stated",
        },
      ],
    };
    const a = extractClaims(store, first.source.id, [input]);
    const b = extractClaims(store, first.source.id, [input]);
    const againIngest = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "determinism",
      publishedAt: "2024-01-01",
      seed: "adv-det-src",
    });
    expect(againIngest.created).toBe(false);
    expect(againIngest.source.id).toBe(first.source.id);
    expect(a.claims[0].id).toBe(b.claims[0].id);
    expect(
      Object.values(store.get().claims).filter(
        (c) => c.sourceId === first.source.id,
      ),
    ).toHaveLength(1);
    expect(a.evidenceLinksCreated).toBeGreaterThanOrEqual(1);
    expect(b.evidenceLinksCreated).toBe(0);
  });
});

describe("CRI adversarial — stale applicability after parameter change", () => {
  it("superseding ParameterSet invalidates prior determinations", () => {
    const { store, dir } = tmpStore();
    const artifact = writeClaimFixture(dir, "stale", { t: "s" });
    const { source } = ingestResearchSource(store, REPO, {
      artifactPath: artifact,
      title: "s",
      publishedAt: "2024-01-01",
      seed: "adv-stale-src",
    });
    const { claims } = extractClaims(store, source.id, [
      {
        title: "c",
        summary: "c",
        parameterSetIds: [CATALOG_SEEDS.ps512],
        algorithmFamilyId: CATALOG_SEEDS.afMlKem,
        seed: "adv-stale-claim",
      },
    ]);
    const { determinations } = evaluateApplicability(store, {
      claimId: claims[0].id,
      targets: [{ assetId: "a", parameterSetId: CATALOG_SEEDS.ps512 }],
    });
    expect(determinations[0].lifecycle).toBe("ACTIVE");

    const neu = registerParameterSet(store, {
      algorithmFamilyId: CATALOG_SEEDS.afMlKem,
      algorithmId: CATALOG_SEEDS.algMlKem,
      publishedName: "ML-KEM-512",
      problemFamilyId: CATALOG_SEEDS.pfModuleLwe,
      structureClass: "STRUCTURED_LATTICE",
      ringDegree: 256,
      moduleRank: 2,
      modulusQ: "3329-revised-profile",
      seed: "adv-stale-ps-new",
    });
    const event = supersedeParameterSet(
      store,
      CATALOG_SEEDS.ps512,
      neu.id,
      "Deployed asset parameter profile changed",
    );
    expect(event.invalidatedApplicabilityIds).toContain(determinations[0].id);
    expect(store.get().applicability[determinations[0].id].lifecycle).toBe(
      "INVALIDATED",
    );
    expect(store.get().parameterSets[CATALOG_SEEDS.ps512].lifecycle).toBe(
      "SUPERSEDED",
    );
  });
});
