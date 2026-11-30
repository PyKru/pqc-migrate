import path from "node:path";
import { describe, expect, it } from "vitest";
import { assessDiscovery, loadRiskWeights } from "../../migration/assessment";
import {
  assessEncryptedData,
  discoverCryptoEstate,
} from "../../migration/discovery";
import { buildSequencingReport } from "../../migration/planning/dependency-map";
import { assessTlsConfigs } from "../../infrastructure/tls/assess";

describe("phase 2 legacy protection", () => {
  const root = path.resolve("examples/sample-estate");

  it("assesses encrypted data and HNDL risk", async () => {
    const encrypted = await assessEncryptedData(root);
    expect(encrypted.readOnly).toBe(true);
    expect(encrypted.summary.total).toBeGreaterThan(0);
    expect(encrypted.summary.highHndl).toBeGreaterThan(0);
  });

  it("assesses TLS configurations without modifying them", async () => {
    const tls = await assessTlsConfigs(root);
    expect(tls.readOnly).toBe(true);
    expect(tls.summary.total).toBeGreaterThan(0);
    expect(tls.summary.classicalOnly).toBeGreaterThan(0);
  });

  it("loads configurable weights and builds sequencing waves", async () => {
    const weights = await loadRiskWeights("examples/config/risk-weights.json");
    expect(weights.hndlLifetime).toBeGreaterThan(0.2);
    const discovery = await discoverCryptoEstate(root);
    const encrypted = await assessEncryptedData(root);
    const assessment = assessDiscovery(discovery, weights, encrypted);
    const sequencing = buildSequencingReport({
      discovery,
      assessment,
      encrypted,
      tls: await assessTlsConfigs(root),
    });
    expect(sequencing.waves.length).toBe(4); // Waves A–D pure-PQ cutover path
    expect(sequencing.purePqEndState).toMatch(/ML-KEM-768/);
    expect(sequencing.hybridRole).toBe("transition-only");
    expect(sequencing.map.nodes.length).toBeGreaterThan(0);
    expect(sequencing.executiveSummary.length).toBeGreaterThan(0);
  });
});
