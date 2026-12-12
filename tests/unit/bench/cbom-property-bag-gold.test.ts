/**
 * CBOM-EX-005 / CBOM-EX-008 / CBOM-EX-010 / CBOM-EX-012 / CBOM-EX-014 / CBOM-EX-016 property-bag gold locks.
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

describe("CBOM-EX-016 property-bag gold", () => {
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
      "pkcs12",
      "passive-network",
    ]);
    expect(CBOM_PROPERTY_BAG_GOLD_CYCLE_ID).toBe("CBOM-EX-016");
    expect(CBOM_PROPERTY_BAG_FIXTURE_IDS).toContain("collect05-multi-slot-v1");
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
  });

  it("scores pkcs12-passive-pair-v1 wire types with zero FN/FP", () => {
    const report = scorePropertyBagGoldFixture(REPO, "pkcs12-passive-pair-v1");
    expect(report.ok).toBe(true);
    expect(report.findings.filter((f) => f.kind !== "tp")).toEqual([]);
    const inv = expandPropertyBagInventory(
      loadPropertyBagInventoryFixture(REPO, "pkcs12-passive-pair-v1"),
    );
    const doc = discoveryInventoryToCbom(inv);
    const p12 = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:p12-ex014",
    );
    const passive = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:passive-ex014",
    );
    expect(p12?.cryptoProperties?.assetType).toBe("certificate");
    expect(passive?.cryptoProperties?.assetType).toBe("protocol");
  });

  it("scores collect05-multi-slot-v1 with evidenceCount=2 and zero FN/FP", () => {
    const report = scorePropertyBagGoldFixture(REPO, "collect05-multi-slot-v1");
    expect(report.ok).toBe(true);
    expect(report.findings.filter((f) => f.kind !== "tp")).toEqual([]);
    const inv = expandPropertyBagInventory(
      loadPropertyBagInventoryFixture(REPO, "collect05-multi-slot-v1"),
    );
    const doc = discoveryInventoryToCbom(inv);
    const cert = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cert-ex016",
    );
    const props = Object.fromEntries(
      (cert?.properties ?? []).map((p) => [p.name, p.value]),
    );
    expect(props["pqcmigrate:evidenceCount"]).toBe("2");
    expect(props["pqcmigrate:evidence.0.collectorId"]).toBe("certificates");
    expect(props["pqcmigrate:evidence.1.collectorId"]).toBe("pkcs12");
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

    const pkcsPassive = loadPropertyBagExpectation(
      REPO,
      "pkcs12-passive-pair-v1",
    );
    expect(pkcsPassive.scoringPath).toBe("B→wire");
    expect(pkcsPassive.collectorsCovered).toEqual([
      "pkcs12",
      "passive-network",
    ]);
    expect(pkcsPassive.cycleId).toBe(CBOM_PROPERTY_BAG_GOLD_CYCLE_ID);

    const multi = loadPropertyBagExpectation(REPO, "collect05-multi-slot-v1");
    expect(multi.scoringPath).toBe("B→wire");
    expect(multi.collectorsCovered).toEqual(["certificates", "pkcs12"]);
    expect(multi.cycleId).toBe(CBOM_PROPERTY_BAG_GOLD_CYCLE_ID);
    expect(multi.assets[0]?.minEvidenceSlots).toBe(2);
  });

  it("contract forbids inventing remaining collectors / nginx-tls / JWKS reopen / private keys / real-discovery COLLECT-05", () => {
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
    expect(contract).toMatch(/JWKS/i);
    expect(contract).toMatch(/private.?key/i);
    expect(contract).toMatch(/live capture|passive telemetry/i);
    expect(contract).toMatch(/collect05-multi-slot|multi-slot/i);
  });
});
