import path from "node:path";
import { describe, expect, it } from "vitest";
import { assessDiscovery } from "../../migration/assessment";
import { discoverCryptoEstate } from "../../migration/discovery";

describe("RSA discovery engine", () => {
  it("inventories the sample estate read-only", async () => {
    const root = path.resolve("examples/sample-estate");
    const report = await discoverCryptoEstate(root);
    expect(report.readOnly).toBe(true);
    expect(report.summary.total).toBeGreaterThan(0);
    expect(report.summary.rsaCount).toBeGreaterThan(0);

    const assessment = assessDiscovery(report);
    expect(assessment.disclaimer.toLowerCase()).toContain("not");
    expect(assessment.assets.length).toBe(report.dependencies.length);
    expect(assessment.organizationScore).toBeGreaterThanOrEqual(0);
  });
});
