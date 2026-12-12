/**
 * CBOM-EX-005 / CBOM-EX-008 / CBOM-EX-010 property-bag gold locks.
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

describe("CBOM-EX-010 property-bag gold", () => {
  it("seed fixtures and expectations exist for labeled collectors", () => {
    expect(CBOM_PROPERTY_BAG_COLLECTORS_SEEDED).toEqual([
      "certificates",
      "tls-endpoint",
      "ssh",
      "tls-config",
      "source-code",
      "dependencies",
    ]);
    expect(CBOM_PROPERTY_BAG_GOLD_CYCLE_ID).toBe("CBOM-EX-010");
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

  it("scores ssh-tls-config-pair-v1 wire coarseness (algorithm) with zero FN/FP", () => {
    const report = scorePropertyBagGoldFixture(REPO, "ssh-tls-config-pair-v1");
    expect(report.ok).toBe(true);
    expect(report.findings.filter((f) => f.kind !== "tp")).toEqual([]);
    const inv = expandPropertyBagInventory(
      loadPropertyBagInventoryFixture(REPO, "ssh-tls-config-pair-v1"),
    );
    const doc = discoveryInventoryToCbom(inv);
    const ssh = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:ssh-ex008",
    );
    const cfg = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cfg-ex008",
    );
    expect(ssh?.cryptoProperties?.assetType).toBe("algorithm");
    expect(cfg?.cryptoProperties?.assetType).toBe("algorithm");
  });

  it("scores source-deps-pair-v1 wire coarseness (algorithm) with zero FN/FP", () => {
    const report = scorePropertyBagGoldFixture(REPO, "source-deps-pair-v1");
    expect(report.ok).toBe(true);
    expect(report.findings.filter((f) => f.kind !== "tp")).toEqual([]);
    const inv = expandPropertyBagInventory(
      loadPropertyBagInventoryFixture(REPO, "source-deps-pair-v1"),
    );
    const doc = discoveryInventoryToCbom(inv);
    const src = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:src-ex010",
    );
    const dep = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:dep-ex010",
    );
    expect(src?.cryptoProperties?.assetType).toBe("algorithm");
    expect(dep?.cryptoProperties?.assetType).toBe("algorithm");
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

  it("expectation declares B→wire for each seeded fixture", () => {
    const certTls = loadPropertyBagExpectation(REPO, "cert-tls-pair-v1");
    expect(certTls.scoringPath).toBe("B→wire");
    expect(certTls.collectorsCovered).toEqual(["certificates", "tls-endpoint"]);
    expect(certTls.cycleId).toBe(CBOM_PROPERTY_BAG_GOLD_CYCLE_ID);

    const sshCfg = loadPropertyBagExpectation(REPO, "ssh-tls-config-pair-v1");
    expect(sshCfg.scoringPath).toBe("B→wire");
    expect(sshCfg.collectorsCovered).toEqual(["ssh", "tls-config"]);
    expect(sshCfg.cycleId).toBe(CBOM_PROPERTY_BAG_GOLD_CYCLE_ID);

    const srcDeps = loadPropertyBagExpectation(REPO, "source-deps-pair-v1");
    expect(srcDeps.scoringPath).toBe("B→wire");
    expect(srcDeps.collectorsCovered).toEqual(["source-code", "dependencies"]);
    expect(srcDeps.cycleId).toBe(CBOM_PROPERTY_BAG_GOLD_CYCLE_ID);
  });

  it("contract forbids inventing remaining collectors / real-discovery COLLECT-05 / runtime use", () => {
    const contract = readFileSync(
      path.join(REPO, "docs/cbom-gold/property-bag-contract.md"),
      "utf8",
    );
    expect(contract).toContain("NOT APPROVED");
    expect(contract).toMatch(/remaining collectors/i);
    expect(contract).toMatch(/real-discovery-cbom/i);
    expect(contract).toContain("NOT_IMPLEMENTED");
    expect(contract).toMatch(/coarseness/i);
    expect(contract).toMatch(/runtime/i);
  });
});
