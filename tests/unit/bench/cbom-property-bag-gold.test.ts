/**
 * CBOM-EX-005 property-bag gold locks (certificates + tls-endpoint seed).
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  assertPropertyBagGoldConsistent,
  CBOM_PROPERTY_BAG_COLLECTORS_SEEDED,
  CBOM_PROPERTY_BAG_FIXTURE_IDS,
  CBOM_PROPERTY_BAG_GOLD_CYCLE_ID,
  expandPropertyBagInventory,
  loadPropertyBagExpectation,
  loadPropertyBagInventoryFixture,
  scorePropertyBagGoldFixture,
} from "../../../bench/cbom-property-bag-gold";
import { discoveryInventoryToCbom } from "../../../capabilities/discovery";

const REPO = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../..",
);

describe("CBOM-EX-005 property-bag gold", () => {
  it("seed fixtures and expectations exist for labeled collectors", () => {
    expect(CBOM_PROPERTY_BAG_COLLECTORS_SEEDED).toEqual([
      "certificates",
      "tls-endpoint",
    ]);
    for (const id of CBOM_PROPERTY_BAG_FIXTURE_IDS) {
      expect(
        existsSync(path.join(REPO, `docs/cbom-gold/fixtures/${id}.json`)),
        id,
      ).toBe(true);
      expect(
        existsSync(path.join(REPO, `docs/cbom-gold/expected/${id}.json`)),
        id,
      ).toBe(true);
    }
    expect(
      existsSync(path.join(REPO, "docs/cbom-gold/property-bag-contract.md")),
    ).toBe(true);
  });

  it("scores cert-tls-pair-v1 B→wire with zero FN/FP", () => {
    const report = scorePropertyBagGoldFixture(REPO, "cert-tls-pair-v1");
    expect(report.cycleId).toBe(CBOM_PROPERTY_BAG_GOLD_CYCLE_ID);
    expect(report.findings.filter((f) => f.kind !== "tp")).toEqual([]);
    expect(report.ok).toBe(true);
    expect(report.fn).toBe(0);
    expect(report.fp).toBe(0);
    expect(report.tp).toBeGreaterThan(0);
  });

  it("assertPropertyBagGoldConsistent passes", () => {
    expect(() => assertPropertyBagGoldConsistent(REPO)).not.toThrow();
  });

  it("does not invent relatedAssetIds on certificate without related ids", () => {
    const inv = expandPropertyBagInventory(
      loadPropertyBagInventoryFixture(REPO, "cert-tls-pair-v1"),
    );
    const doc = discoveryInventoryToCbom(inv);
    const cert = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cert-ex005",
    );
    expect(
      cert?.properties?.some((p) => p.name === "pqcmigrate:relatedAssetIds"),
    ).toBe(false);
  });

  it("expectation declares B→wire and seeded collectors only", () => {
    const exp = loadPropertyBagExpectation(REPO, "cert-tls-pair-v1");
    expect(exp.scoringPath).toBe("B→wire");
    expect(exp.collectorsCovered).toEqual(["certificates", "tls-endpoint"]);
    expect(exp.cycleId).toBe(CBOM_PROPERTY_BAG_GOLD_CYCLE_ID);
  });

  it("contract forbids inventing remaining collectors / real-discovery COLLECT-05", () => {
    const contract = readFileSync(
      path.join(REPO, "docs/cbom-gold/property-bag-contract.md"),
      "utf8",
    );
    expect(contract).toContain("NOT APPROVED");
    expect(contract).toMatch(/remaining collectors/i);
    expect(contract).toMatch(/real-discovery-cbom/i);
    expect(contract).toContain("NOT_IMPLEMENTED");
  });
});
