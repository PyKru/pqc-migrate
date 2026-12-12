/**
 * CRI-ENTERPRISE-TRANSFORM-01 W5 — maturity exit claim verifier.
 */
import { describe, expect, it } from "vitest";
import { verifyMaturityExitClaims } from "../../core/security-assessment/maturity-exit-claims";

describe("CRI-ENTERPRISE-TRANSFORM-01 maturity exit claims", () => {
  it("passes honesty locks without sealing Exits 5–6 or all-six Met", async () => {
    const report = await verifyMaturityExitClaims(process.cwd());
    expect(report.mission).toBe("CRI-ENTERPRISE-TRANSFORM-01");
    expect(report.claimsAllSixExitsMet).toBe(false);
    expect(report.claimsExit5Met).toBe(false);
    expect(report.claimsExit6Met).toBe(false);
    expect(report.summary.fail).toBe(0);
    expect(
      report.checks.find((c) => c.id === "exit5-orch-gap-open")?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit3-ranking-deltas-locked")?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "cross-ready-token-forbidden")?.status,
    ).toBe("pass");
  });
});
