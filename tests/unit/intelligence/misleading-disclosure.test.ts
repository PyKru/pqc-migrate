/**
 * Central value-proposition adversarial scenario:
 * Sensational secondary reporting claims "ML-KEM is broken", while the primary
 * paper is theoretical and scoped to ML-KEM-512 only. Inventory contains
 * multiple parameter sets and an unused dependency capability.
 *
 * The system must NOT emit a blanket organizational vulnerability alert.
 */
import { describe, expect, it } from "vitest";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promises as fs } from "node:fs";
import {
  createLocalFixtureAdapter,
  ingestResearchSources,
  normalizeDocuments,
  runIntelligencePipeline,
  summarizeImpact,
} from "../../../intelligence";
import type { CryptographicAsset } from "../../../discovery/types";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SCENARIO = "examples/intelligence-lab/adversarial-misleading";

async function loadMisleadingEstate(): Promise<CryptographicAsset[]> {
  const raw = JSON.parse(
    await fs.readFile(
      path.join(ROOT, SCENARIO, "inventory/misleading-disclosure-estate.json"),
      "utf8"
    )
  ) as { assets: CryptographicAsset[] };
  return raw.assets;
}

describe("adversarial misleading research disclosure", () => {
  it("refuses blanket organizational vulnerability from sensational ML-KEM 'broken' coverage", async () => {
    const assets = await loadMisleadingEstate();
    expect(assets.map((a) => a.parameterSet).filter(Boolean)).toEqual(
      expect.arrayContaining(["ML-KEM-512", "ML-KEM-768", "ML-KEM-1024"])
    );
    expect(assets.some((a) => a.metadata?.capabilityOnly === "true")).toBe(true);

    const adapter = createLocalFixtureAdapter({
      repoRoot: ROOT,
      localRootsOverride: [`${SCENARIO}/research`],
    });

    const ingested = await ingestResearchSources({ adapters: [adapter] });
    expect(ingested.documents.some((d) => d.publicationType === "news")).toBe(true);
    expect(
      ingested.documents.some((d) => d.documentId === "synth-primary-mlkem512-theoretical")
    ).toBe(true);

    const { findings, skipped } = normalizeDocuments(ingested.documents);

    // Secondary sensational article must not become a verified claim
    expect(skipped.some((s) => s.documentId.includes("sensational-news"))).toBe(true);
    expect(findings.some((f) => f.id === "news-claim-must-not-extract")).toBe(false);
    expect(findings.some((f) => /completely broken|all parameter sets/i.test(f.title))).toBe(
      false
    );

    // Only the primary theoretical claim is extractable
    expect(findings).toHaveLength(1);
    expect(findings[0]?.id).toBe("finding-synth-mlkem512-asymp-only");
    expect(findings[0]?.findingType).toBe("mathematical-cryptanalysis");
    expect(findings[0]?.attackModel.demonstrated).toBe(false);
    expect(findings[0]?.attackModel.asymptotic).toBe(true);

    const run = await runIntelligencePipeline({
      adapters: [adapter],
      assets,
      runId: "adversarial-misleading-disclosure",
      startedAt: "2026-06-02T00:00:00.000Z",
      finishedAt: "2026-06-02T00:00:01.000Z",
      assessedAt: "2026-06-02T00:00:00.000Z",
      synthetic: true,
    });

    const impact = summarizeImpact(run);

    // Central assertion: zero confirmed organizational exposures
    expect(impact.confirmed).toBe(0);
    expect(run.exposures.every((e) => e.state !== "CONFIRMED_AFFECTED")).toBe(true);

    // No recommendation may claim a confirmed break / critical blanket response
    for (const rec of run.recommendations.filter((r) => r.status === "open")) {
      expect(rec.priority).not.toBe("critical");
      expect(rec.rationale.toLowerCase()).not.toMatch(/confirmed break|all ml-kem|completely broken/);
    }

    const byAsset = (id: string) => run.exposures.filter((e) => e.assetId === id);

    // ML-KEM-768 / 1024 are out of scope for the primary paper
    for (const id of ["asset-prod-mlkem768", "asset-prod-mlkem1024"]) {
      const states = byAsset(id).map((e) => e.state);
      expect(states.length).toBeGreaterThan(0);
      expect(states.every((s) => s === "NOT_AFFECTED_BY_THIS_FINDING")).toBe(true);
    }

    // ML-KEM-512 may be relevant but must not be confirmed (theoretical + unknown conditions)
    const mlkem512 = byAsset("asset-prod-mlkem512");
    expect(mlkem512.length).toBeGreaterThan(0);
    expect(mlkem512.every((e) => e.state !== "CONFIRMED_AFFECTED")).toBe(true);
    expect(
      mlkem512.some(
        (e) =>
          e.state === "REQUIRES_EXPERT_REVIEW" ||
          e.state === "POTENTIALLY_AFFECTED" ||
          e.state === "UNKNOWN"
      )
    ).toBe(true);

    // Unused dependency capability cannot become confirmed exposure
    const unused = byAsset("asset-dep-mlkem-capability-unused");
    expect(unused.every((e) => e.state !== "CONFIRMED_AFFECTED")).toBe(true);
    const unusedMatch = run.matches.find((m) => m.assetId === "asset-dep-mlkem-capability-unused");
    expect(unusedMatch?.matchingRule).toBe("dependency-capability-without-usage");

    // Comment-only panic note stays weak
    const comment = byAsset("asset-comment-mlkem-panic");
    expect(comment.every((e) => e.state !== "CONFIRMED_AFFECTED")).toBe(true);
    expect(
      run.matches.find((m) => m.assetId === "asset-comment-mlkem-panic")?.matchingRule
    ).toBe("weak-observation-primitive");

    // Unrelated RSA asset must not be implicated by the ML-KEM disclosure
    expect(byAsset("asset-rsa-unrelated")).toHaveLength(0);
    expect(run.matches.some((m) => m.assetId === "asset-rsa-unrelated")).toBe(false);

    // Organizational summary must not look like a blanket alert
    expect(impact.confirmed).toBe(0);
    expect(impact.notAffected + impact.expertReview + impact.potential + impact.unknown).toBe(
      impact.confirmed +
        impact.potential +
        impact.notAffected +
        impact.unknown +
        impact.expertReview
    );
    expect(impact.notAffected).toBeGreaterThanOrEqual(2);
  });
});
