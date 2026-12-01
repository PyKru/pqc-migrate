/**
 * CRI-ENGINEERING-01 — integration: ingestion → applicability end-to-end.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  CATALOG_SEEDS,
  runModuleLweEndToEnd,
  CriResearchStore,
} from "../../../cri";

const REPO = path.resolve(__dirname, "../../..");

describe("CRI-ENGINEERING-01 pipeline e2e", () => {
  it("processes Module-LWE subset case with exact vs family vs missing params", () => {
    const storeRoot = mkdtempSync(path.join(tmpdir(), "cri-e2e-"));
    const result = runModuleLweEndToEnd({ storeRoot, repoRoot: REPO });

    expect(result.source.contentDigest).toMatch(/^[a-f0-9]{64}$/);
    expect(result.source.publishedAt).toBe("2024-06-15");
    expect(result.source.trustClass).toBe("QUARANTINED");
    expect(result.claims).toHaveLength(1);
    expect(result.claims[0].parameterSetIds).toEqual([CATALOG_SEEDS.ps512]);

    const byAsset = Object.fromEntries(
      result.determinations.map((d) => [d.assetId, d]),
    );

    expect(byAsset["asset-mlkem-512-prod"].matchQuality).toBe("EXACT");
    expect(byAsset["asset-mlkem-512-prod"].verdict).toBe("PARTIALLY_APPLICABLE");

    expect(byAsset["asset-mlkem-768-prod"].matchQuality).toBe("PARTIAL_PARAMS");
    expect(byAsset["asset-mlkem-768-prod"].verdict).toBe("PARTIALLY_APPLICABLE");
    expect(byAsset["asset-mlkem-768-prod"].verdict).not.toBe("APPLICABLE");

    expect(byAsset["asset-mlkem-1024-prod"].verdict).not.toBe("APPLICABLE");

    expect(byAsset["asset-family-only-lattice"].matchQuality).toBe("FAMILY_ONLY");
    expect(byAsset["asset-family-only-lattice"].verdict).toBe("NOT_APPLICABLE");

    expect(byAsset["asset-missing-params"].verdict).toBe("INSUFFICIENT_EVIDENCE");

    expect(result.attack?.practicality.practicalExploitability).toBeNull();
    expect(
      result.attack?.refusedPromotions.some((p: string) =>
        /DIM_PRACTICAL/i.test(p),
      ),
    ).toBe(true);

    const store = new CriResearchStore(storeRoot);
    expect(store.get().history.length).toBeGreaterThan(0);
    expect(store.get().schemaVersion).toBe("cri-srm-1.2.0");
  });
});
