/**
 * CBOM-EX-005 / CBOM-EX-008 / CBOM-EX-010 / CBOM-EX-012 property-bag gold locks.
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

describe("CBOM-EX-012 property-bag gold", () => {
  it("seed fixtures and expectations exist for labeled collectors", () => {
    expect(CBOM_PROPERTY_BAG_COLLECTORS_SEEDED).toEqual([
      "certificates",
      "tls-endpoint",
      "ssh",
      "tls-config",
      "source-code",
      "dependencies",
      "apache-tls",
      "kubernetes-tls",
    ]);
    expect(CBOM_PROPERTY_BAG_GOLD_CYCLE_ID).toBe("CBOM-EX-012");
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
  });

  it("scores source-deps-pair-v1 wire coarseness (algorithm) with zero FN/FP", () => {
    const report = scorePropertyBagGoldFixture(REPO, "source-deps-pair-v1");
    expect(report.ok).toBe(true);
    expect(report.findings.filter((f) => f.kind !== "tp")).toEqual([]);
  });

  it("scores apache-k8s-tls-pair-v1 wire types with zero FN/FP", () => {
    const report = scorePropertyBagGoldFixture(REPO, "apache-k8s-tls-pair-v1");
    expect(report.ok).toBe(true);
    expect(report.findings.filter((f) => f.kind !== "tp")).toEqual([]);
    const inv = expandPropertyBagInventory(
      loadPropertyBagInventoryFixture(REPO, "apache-k8s-tls-pair-v1"),
    );
    const doc = discoveryInventoryToCbom(inv);
    const apache = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:apache-ex012",
    );
    const k8s = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:k8s-ex012",
    );
    expect(apache?.cryptoProperties?.assetType).toBe("algorithm");
    expect(k8s?.cryptoProperties?.assetType).toBe("certificate");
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
    expect(sshCfg.collectorsCovered).toEqual(["ssh", "tls-config"]);
    expect(sshCfg.cycleId).toBe(CBOM_PROPERTY_BAG_GOLD_CYCLE_ID);

    const srcDeps = loadPropertyBagExpectation(REPO, "source-deps-pair-v1");
    expect(srcDeps.collectorsCovered).toEqual(["source-code", "dependencies"]);
    expect(srcDeps.cycleId).toBe(CBOM_PROPERTY_BAG_GOLD_CYCLE_ID);

    const apacheK8s = loadPropertyBagExpectation(
      REPO,
      "apache-k8s-tls-pair-v1",
    );
    expect(apacheK8s.scoringPath).toBe("B→wire");
    expect(apacheK8s.collectorsCovered).toEqual([
      "apache-tls",
      "kubernetes-tls",
    ]);
    expect(apacheK8s.cycleId).toBe(CBOM_PROPERTY_BAG_GOLD_CYCLE_ID);
  });

  it("contract forbids inventing remaining collectors / nginx-tls / real-discovery COLLECT-05", () => {
    const contract = readFileSync(
      path.join(REPO, "docs/cbom-gold/property-bag-contract.md"),
      "utf8",
    );
    expect(contract).toContain("NOT APPROVED");
    expect(contract).toMatch(/remaining collectors/i);
    expect(contract).toMatch(/real-discovery-cbom/i);
    expect(contract).toContain("NOT_IMPLEMENTED");
    expect(contract).toMatch(/coarseness/i);
    expect(contract).toMatch(/nginx-tls/i);
    expect(contract).toMatch(/live K8s/i);
  });
});
