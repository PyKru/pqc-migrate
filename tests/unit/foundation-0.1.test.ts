import { describe, expect, it } from "vitest";
import path from "node:path";
import { discoverCryptoEstate } from "../../migration/discovery";
import { assessDiscovery } from "../../migration/assessment";
import { assessMaturity } from "../../engines/risk/maturity";
import { roundTripProof } from "../../migration/validation";
import { createHybridKeyring } from "../../core/crypto";
import {
  buildFoundationReportBundle,
  renderFoundationReport,
} from "../../core/reporting/discovery-report";
import * as engines from "../../engines";

describe("Foundation 0.1.0 — engines and maturity", () => {
  it("exposes seven engine facades", () => {
    expect(engines.discovery).toBeDefined();
    expect(engines.risk).toBeDefined();
    expect(engines.pqc).toBeDefined();
    expect(engines.compatibility).toBeDefined();
    expect(engines.migration).toBeDefined();
    expect(engines.validation).toBeDefined();
    expect(engines.policy).toBeDefined();
  });

  it("assesses maturity and renders multi-format discovery reports", async () => {
    const root = path.resolve("examples/sample-estate");
    const discovery = await discoverCryptoEstate(root);
    const assessment = assessDiscovery(discovery);
    const proof = roundTripProof(createHybridKeyring(), "hybrid-dual");
    expect(proof.ok).toBe(true);

    const maturity = assessMaturity({
      discovery,
      assessment,
      hasMigrationPlan: true,
      hasPqcRoundTripProof: proof.ok,
      activePhase: "rsa-legacy",
    });
    expect(maturity.level).toBeGreaterThanOrEqual(2);
    expect(maturity.disclaimer.toLowerCase()).toContain("not an official nist");

    const bundle = buildFoundationReportBundle({
      discovery,
      assessment,
      maturity,
    });
    expect(bundle.release).toBe("0.1.0");
    expect(bundle.recommendations.length).toBeGreaterThan(0);

    const json = renderFoundationReport(bundle, "json");
    expect(json).toContain("PQC Migrate");
    const yaml = renderFoundationReport(bundle, "yaml");
    expect(yaml).toContain("product:");
    const html = renderFoundationReport(bundle, "html");
    expect(html).toContain("<!DOCTYPE html>");
    expect(html).toContain("Maturity");
    const csv = renderFoundationReport(bundle, "csv");
    expect(csv).toMatch(/# postureBanner:/);
    expect(csv.split("\n").find((line) => /priority/i.test(line))).toBeTruthy();
  });
});
