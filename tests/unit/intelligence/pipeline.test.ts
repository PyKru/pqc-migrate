import { describe, expect, it } from "vitest";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promises as fs } from "node:fs";
import {
  assertNoArbitraryUrlFetch,
  createLocalFixtureAdapter,
  generateRecommendations,
  getKnowledgeBaseVersion,
  ingestResearchSources,
  listAssumptions,
  listPrimitives,
  matchFindingsToInventory,
  normalizeDocuments,
  assessExposures,
  applyFindingRevisions,
  reassessAgainstInventory,
  resolvePrimitiveByName,
  runIntelligencePipeline,
  type CryptographicFinding,
} from "../../../intelligence";
import type { CryptographicAsset } from "../../../discovery/types";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");

async function loadEstate(): Promise<CryptographicAsset[]> {
  const raw = JSON.parse(
    await fs.readFile(
      path.join(ROOT, "examples/intelligence-lab/inventory/acme-crypto-estate.json"),
      "utf8"
    )
  ) as { assets: CryptographicAsset[] };
  return raw.assets;
}

describe("intelligence knowledge model", () => {
  it("covers ML-KEM/ML-DSA/SLH-DSA and classical primitives with assumptions", () => {
    const prims = listPrimitives();
    expect(prims.map((p) => p.name)).toEqual(
      expect.arrayContaining(["ML-KEM", "ML-DSA", "SLH-DSA", "RSA", "ECDSA", "ECDH", "EdDSA"])
    );
    expect(listAssumptions().map((a) => a.assumptionId)).toEqual(
      expect.arrayContaining(["assump-mlwe", "assump-if", "assump-ecdlp", "assump-hash-preimage"])
    );
    expect(getKnowledgeBaseVersion()).toMatch(/^kb-/);
    expect(resolvePrimitiveByName("CRYSTALS-Kyber")?.primitiveId).toBe("prim-ml-kem");
    expect(resolvePrimitiveByName("Dilithium")?.primitiveId).toBe("prim-ml-dsa");
  });
});

describe("research ingestion", () => {
  it("ingests allowlisted local synthetic docs with provenance hashes", async () => {
    const adapter = createLocalFixtureAdapter({
      repoRoot: ROOT,
      localRootsOverride: ["examples/intelligence-lab/research"],
    });
    const result = await ingestResearchSources({ adapters: [adapter] });
    expect(result.documents.length).toBeGreaterThanOrEqual(5);
    for (const doc of result.documents) {
      expect(doc.contentSha256).toMatch(/^[a-f0-9]{64}$/);
      expect(doc.authenticity).toBe("ALLOWLISTED_LOCAL");
      expect(doc.retrievedAt).toBeTruthy();
    }
    expect(result.documents.some((d) => d.publicationType === "news")).toBe(true);
  });

  it("records malformed JSON as structured failure", async () => {
    const adapter = createLocalFixtureAdapter({
      repoRoot: ROOT,
      localRootsOverride: ["tests/fixtures/intelligence/v1/adversarial"],
    });
    const result = await ingestResearchSources({ adapters: [adapter] });
    expect(result.failures.some((f) => f.code === "MALFORMED_JSON")).toBe(true);
  });

  it("rejects arbitrary remote URL fetch", () => {
    expect(() => assertNoArbitraryUrlFetch("http://169.254.169.254/latest/meta-data")).toThrow(
      /SSRF|rejected/i
    );
  });
});

describe("finding normalization", () => {
  it("skips secondary news and extracts structured claims", async () => {
    const adapter = createLocalFixtureAdapter({
      repoRoot: ROOT,
      localRootsOverride: ["examples/intelligence-lab/research"],
    });
    const ingested = await ingestResearchSources({ adapters: [adapter] });
    const { findings, skipped } = normalizeDocuments(ingested.documents);
    expect(skipped.some((s) => s.reason.toLowerCase().includes("secondary"))).toBe(true);
    expect(findings.some((f) => f.id === "should-never-extract")).toBe(false);
    expect(findings.some((f) => f.id === "finding-synth-mlwe-asymp")).toBe(true);
    expect(findings.some((f) => f.synthetic)).toBe(true);
  });
});

describe("inventory matching", () => {
  it("does not auto-implicate all parameter sets", async () => {
    const assets = await loadEstate();
    const finding: CryptographicFinding = {
      id: "f-param",
      title: "param only 768",
      summary: "t",
      sourceReferences: [],
      findingType: "parameter-set-weakness",
      attackModel: {
        classicalAttacker: true,
        quantumAttacker: false,
        passive: true,
        active: false,
        offline: true,
        online: false,
        asymptotic: false,
        concrete: true,
        demonstrated: true,
        complexityNotes: [],
      },
      securityImpact: "t",
      relationships: [
        {
          strength: "DIRECTLY_AFFECTS",
          targetKind: "parameter-set",
          targetId: "ps-ml-kem-768",
          rationale: "768 only",
          evidenceRefs: [],
        },
        {
          strength: "MAY_AFFECT",
          targetKind: "primitive",
          targetId: "prim-ml-kem",
          rationale: "family",
          evidenceRefs: [],
        },
      ],
      applicabilityConditions: [],
      status: "CLAIM_EXTRACTED",
      confidence: { level: "medium", rationale: [] },
      knowledgeBaseVersion: "kb-test",
      synthetic: true,
    };
    const matches = matchFindingsToInventory([finding], assets);
    const m1024 = matches.find((m) => m.assetId === "asset-impl-mlkem1024");
    expect(m1024?.relationshipStrength).toBe("NOT_APPLICABLE");
    const m768 = matches.find((m) => m.assetId === "asset-dep-mlkem768");
    expect(m768?.matchedParameterSet).toBe("ps-ml-kem-768");
  });

  it("keeps comment matches weak and capability-only distinct", async () => {
    const assets = await loadEstate();
    const finding: CryptographicFinding = {
      id: "f-prim",
      title: "mlkem",
      summary: "t",
      sourceReferences: [],
      findingType: "implementation-vulnerability",
      attackModel: {
        classicalAttacker: true,
        quantumAttacker: false,
        passive: false,
        active: true,
        offline: false,
        online: true,
        asymptotic: false,
        concrete: true,
        demonstrated: true,
        complexityNotes: [],
      },
      securityImpact: "t",
      relationships: [
        {
          strength: "DIRECTLY_AFFECTS",
          targetKind: "primitive",
          targetId: "prim-ml-kem",
          rationale: "prim",
          evidenceRefs: [],
        },
      ],
      applicabilityConditions: [],
      status: "CLAIM_EXTRACTED",
      confidence: { level: "medium", rationale: [] },
      knowledgeBaseVersion: "kb-test",
      synthetic: true,
    };
    const matches = matchFindingsToInventory([finding], assets);
    expect(matches.find((m) => m.assetId === "asset-comment-mlkem")?.matchingRule).toBe(
      "weak-observation-primitive"
    );
    expect(
      matches.find((m) => m.assetId === "asset-unused-dep-mlkem")?.matchingRule
    ).toBe("dependency-capability-without-usage");
  });
});

describe("exposure assessment adversarial cases", () => {
  it("never confirms from weak research status even with strong inventory", async () => {
    const assets = await loadEstate();
    const finding: CryptographicFinding = {
      id: "f-weak-research",
      title: "unassessed",
      summary: "t",
      sourceReferences: [],
      findingType: "implementation-vulnerability",
      attackModel: {
        classicalAttacker: true,
        quantumAttacker: false,
        passive: false,
        active: true,
        offline: false,
        online: true,
        asymptotic: false,
        concrete: true,
        demonstrated: true,
        complexityNotes: [],
      },
      securityImpact: "t",
      relationships: [
        {
          strength: "DIRECTLY_AFFECTS",
          targetKind: "parameter-set",
          targetId: "ps-rsa-2048",
          rationale: "rsa",
          evidenceRefs: [],
        },
        {
          strength: "DIRECTLY_AFFECTS",
          targetKind: "primitive",
          targetId: "prim-rsa",
          rationale: "rsa",
          evidenceRefs: [],
        },
      ],
      applicabilityConditions: [],
      status: "UNASSESSED",
      confidence: { level: "low", rationale: [] },
      knowledgeBaseVersion: "kb-test",
      synthetic: true,
    };
    const matches = matchFindingsToInventory([finding], assets);
    const exposures = assessExposures([finding], matches);
    const rsa = exposures.find((e) => e.assetId === "asset-tls-rsa2048-prod");
    expect(rsa?.state).toBe("UNKNOWN");
    expect(rsa?.state).not.toBe("CONFIRMED_AFFECTED");
  });

  it("sends theoretical MLWE claims to expert review, not confirmed", async () => {
    const adapter = createLocalFixtureAdapter({
      repoRoot: ROOT,
      localRootsOverride: ["examples/intelligence-lab/research"],
    });
    const run = await runIntelligencePipeline({
      adapters: [adapter],
      assets: await loadEstate(),
      synthetic: true,
      runId: "test-mlwe",
      assessedAt: "2026-01-01T00:00:00.000Z",
      startedAt: "2026-01-01T00:00:00.000Z",
      finishedAt: "2026-01-01T00:00:01.000Z",
    });
    const mlweExposures = run.exposures.filter((e) =>
      e.findingId.includes("mlwe")
    );
    expect(mlweExposures.length).toBeGreaterThan(0);
    expect(mlweExposures.every((e) => e.state !== "CONFIRMED_AFFECTED")).toBe(true);
    expect(
      mlweExposures.some(
        (e) =>
          e.state === "REQUIRES_EXPERT_REVIEW" || e.state === "POTENTIALLY_AFFECTED"
      )
    ).toBe(true);
  });

  it("can confirm RSA deprecation on directly observed TLS RSA-2048", async () => {
    const adapter = createLocalFixtureAdapter({
      repoRoot: ROOT,
      localRootsOverride: ["examples/intelligence-lab/research"],
    });
    const ingested = await ingestResearchSources({ adapters: [adapter] });
    const { findings } = normalizeDocuments(ingested.documents);
    const rsaFinding = findings.find((f) => f.id === "finding-synth-rsa2048-deprecate");
    expect(rsaFinding).toBeTruthy();
    const assets = await loadEstate();
    const matches = matchFindingsToInventory([rsaFinding!], assets);
    const exposures = assessExposures([rsaFinding!], matches, {
      assessedAt: "2026-01-01T00:00:00.000Z",
    });
    const hit = exposures.find((e) => e.assetId === "asset-tls-rsa2048-prod");
    expect(hit?.state).toBe("CONFIRMED_AFFECTED");
    const recs = generateRecommendations([rsaFinding!], exposures, assets);
    expect(recs.some((r) => r.assetId === "asset-tls-rsa2048-prod")).toBe(true);
    expect(
      recs.find((r) => r.assetId === "asset-tls-rsa2048-prod")?.verificationRequirements.length
    ).toBeGreaterThan(0);
  });
});

describe("reassessment history", () => {
  it("preserves prior assessments and records transitions on retraction", async () => {
    const assets = await loadEstate();
    const adapter1 = createLocalFixtureAdapter({
      repoRoot: ROOT,
      localRootsOverride: ["examples/intelligence-lab/research"],
    });
    const ingested = await ingestResearchSources({ adapters: [adapter1] });
    let { findings } = normalizeDocuments(ingested.documents);
    findings = findings.filter((f) =>
      ["finding-synth-libpqclite-decap", "finding-synth-rsa2048-deprecate"].includes(f.id)
    );
    const matches = matchFindingsToInventory(findings, assets);
    const prior = assessExposures(findings, matches, {
      assessedAt: "2026-02-01T00:00:00.000Z",
    });
    const priorRecs = generateRecommendations(findings, prior, assets);

    // Add retraction document findings
    const allFindings = normalizeDocuments(ingested.documents).findings;
    const withRetraction = applyFindingRevisions(allFindings);
    expect(
      withRetraction.find((f) => f.id === "finding-synth-libpqclite-decap")?.status
    ).toBe("RETRACTED");

    const result = reassessAgainstInventory(
      withRetraction,
      assets,
      prior,
      priorRecs,
      "synthetic retraction",
      "2026-05-01T00:00:00.000Z"
    );
    expect(result.history).toHaveLength(2);
    expect(result.transitions.length).toBeGreaterThan(0);
    const libTransition = result.transitions.find((t) =>
      t.findingId.includes("libpqclite")
    );
    expect(libTransition?.toState).toBe("NOT_AFFECTED_BY_THIS_FINDING");
  });
});

describe("reproducibility", () => {
  it("same inputs yield equivalent exposure states", async () => {
    const assets = await loadEstate();
    const adapter = createLocalFixtureAdapter({
      repoRoot: ROOT,
      localRootsOverride: ["examples/intelligence-lab/research"],
    });
    const a = await runIntelligencePipeline({
      adapters: [adapter],
      assets,
      runId: "repro-a",
      assessedAt: "2026-01-01T00:00:00.000Z",
      startedAt: "2026-01-01T00:00:00.000Z",
      finishedAt: "2026-01-01T00:00:01.000Z",
      synthetic: true,
    });
    const b = await runIntelligencePipeline({
      adapters: [adapter],
      assets,
      runId: "repro-b",
      assessedAt: "2026-01-01T00:00:00.000Z",
      startedAt: "2026-01-01T00:00:00.000Z",
      finishedAt: "2026-01-01T00:00:01.000Z",
      synthetic: true,
    });
    expect(
      a.exposures.map((e) => `${e.findingId}|${e.assetId}|${e.state}`).sort()
    ).toEqual(
      b.exposures.map((e) => `${e.findingId}|${e.assetId}|${e.state}`).sort()
    );
  });
});
