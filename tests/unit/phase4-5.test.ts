import path from "node:path";
import { describe, expect, it } from "vitest";
import { inventoryCertificates } from "../../infrastructure/certificates/inventory";
import { planCertificateLifecycle } from "../../infrastructure/certificates/lifecycle";
import {
  assessHybridTlsStacks,
  lookupStack,
} from "../../infrastructure/tls/hybrid-stacks";
import {
  advanceOrchestrator,
  createOrchestratorJob,
  rollbackOrchestrator,
} from "../../migration/orchestration/orchestrator";
import { runSecurityAssessment } from "../../core/security-assessment";
import { PqcMigrateClient } from "../../integrations/typescript/client";

describe("phase 4 enterprise migration", () => {
  it("plans certificate lifecycle without auto-replace", async () => {
    const inventory = await inventoryCertificates(
      path.resolve("examples/sample-estate"),
    );
    const plan = planCertificateLifecycle(inventory);
    expect(plan.nonForced).toBe(true);
    expect(plan.items.every((i) => i.autoReplace === false)).toBe(true);
    expect(plan.items.every((i) => i.requiresAuthorization)).toBe(true);
  });

  it("provides TLS hybrid stack matrix guidance", () => {
    const assessment = assessHybridTlsStacks(2);
    expect(assessment.stackProfiles.length).toBeGreaterThan(3);
    expect(lookupStack("OpenSSL")?.hybridKex).toBeDefined();
    expect(assessment.disclaimer.toLowerCase()).toContain("not a certification");
  });

  it("orchestrates canary flow and supports rollback", () => {
    let job = createOrchestratorJob({ dryRun: true, canaryPercent: 5 });
    expect(job.dryRun).toBe(true);
    for (let i = 0; i < 16 && job.status === "active"; i++) {
      job = advanceOrchestrator(job);
    }
    expect(job.status).toBe("completed");
    const rolled = rollbackOrchestrator(job);
    expect(rolled.status).toBe("rolled-back");
  });

  it("blocks unauthorized non-dry-run orchestrator start", () => {
    expect(() =>
      createOrchestratorJob({ dryRun: false, authorize: false }),
    ).toThrow(/Authorization required/);
  });
});

describe("phase 5 global deployment artifacts", () => {
  it("produces a security self-assessment with no silent-downgrade failures", () => {
    const report = runSecurityAssessment();
    expect(report.disclaimer.toLowerCase()).toMatch(/independent review|fips/);
    const silent = report.items.find((i) => i.id === "no-silent-downgrade");
    expect(silent?.status).toBe("pass");
    expect(report.scorecard.fail).toBe(0);
    expect(report.items.find((i) => i.id === "third-party-audit")?.status).toBe(
      "pass",
    );
    expect(report.items.find((i) => i.id === "openssl-provider")?.status).toBe(
      "pass",
    );
  });

  it("TypeScript SDK constructs and rejects error responses", async () => {
    const client = new PqcMigrateClient({
      baseUrl: "http://example.test",
      fetchImpl: async () =>
        new Response(JSON.stringify({ error: "nope" }), { status: 400 }),
    });
    await expect(client.status()).rejects.toThrow(/nope/);
  });
});
