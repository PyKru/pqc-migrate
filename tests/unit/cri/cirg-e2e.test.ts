/**
 * CRI-ENGINEERING-02 — CIRG Nov 30 Anthropic assessment integration.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  CATALOG_SEEDS,
  runCirgAnthropicEndToEnd,
  CriResearchStore,
} from "../../../cri";

const REPO = path.resolve(__dirname, "../../..");

describe("CRI-ENGINEERING-02 CIRG Anthropic e2e", () => {
  it("runs full pipeline with structured vs unstructured distinctions", () => {
    const storeRoot = mkdtempSync(path.join(tmpdir(), "cri-cirg-"));
    const result = runCirgAnthropicEndToEnd({ storeRoot, repoRoot: REPO });

    expect(result.engineeringSlice).toBe("CRI-ENGINEERING-02");
    expect(result.parentAuthorization).toBe("CRI-ENGINEERING-01");
    expect(result.sourceUri).toBe("https://cirg.org/statements/1/");
    expect(result.source.publishedAt).toBe("2026-11-30");
    expect(result.integrity.ok).toBe(true);
    expect(result.source.trustClass).toBe("QUARANTINED");

    const stageNames = result.stages.map((s) => s.stage);
    expect(stageNames).toEqual([
      "ResearchSource",
      "ProvenanceVerification",
      "ClaimExtraction",
      "ParameterIdentification",
      "AttackClassification",
      "AssetMatching",
      "ApplicabilityConclusion",
    ]);
    expect(result.stages.every((s) => s.status === "ok")).toBe(true);

    expect(result.claims.length).toBe(3);
    const primary = result.claims.find((c) =>
      c.id.includes("cirg-claim-q-qp") ||
      c.parameterSetIds.includes(CATALOG_SEEDS.ps512),
    );
    expect(primary?.parameterSetIds).toEqual([CATALOG_SEEDS.ps512]);
    expect(
      primary?.dimensions.every((d) => d.assertionKind === "SOURCE_ASSERTION"),
    ).toBe(true);

    const attack = result.attackAssessments[0];
    expect(attack.practicalExploitability?.practical).toBe(false);
    expect(attack.quantumResources?.uncertaintyClass).toBe("HIGH");
    expect(attack.quantumResources?.favorableAssumptions?.length).toBeGreaterThan(
      0,
    );
    expect(attack.asymptoticComplexity?.value).toMatch(/log/);

    const byAsset = Object.fromEntries(
      result.applicability
        .filter((d) => d.claimId === primary?.id)
        .map((d) => [d.assetId!, d]),
    );
    expect(byAsset["asset-mlkem-512"].matchQuality).toBe("EXACT");
    expect(byAsset["asset-mlkem-512"].verdict).toBe("PARTIALLY_APPLICABLE");
    expect(byAsset["asset-mlkem-768"].verdict).not.toBe("APPLICABLE");
    expect(byAsset["asset-family-only-lattice"].verdict).toBe("NOT_APPLICABLE");
    expect(byAsset["asset-missing-params"].verdict).toBe(
      "INSUFFICIENT_EVIDENCE",
    );

    // Unstructured claim must not mark ML-KEM as APPLICABLE
    const unstructuredOnMlkem = result.applicability.find(
      (d) =>
        d.assetId === "asset-mlkem-512" &&
        d.claimId !== primary?.id,
    );
    expect(unstructuredOnMlkem?.verdict).not.toBe("APPLICABLE");

    const store = new CriResearchStore(storeRoot);
    expect(Object.keys(store.get().attackAssessments).length).toBeGreaterThan(0);
  });
});
