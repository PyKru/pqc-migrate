/**
 * CRI-ENTERPRISE-TRANSFORM-01 W5 — maturity exit claim verifier.
 * Extended by CRI-EXIT5-LAB-ORCH-EVIDENCE-01 Exit-5 honesty locks.
 */
import { describe, expect, it } from "vitest";
import {
  claimsFleetCutoverOrExit5MetInvent,
  verifyMaturityExitClaims,
} from "../../core/security-assessment/maturity-exit-claims";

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
    expect(
      report.checks.find((c) => c.id === "exit5-auto-replace-forbidden")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit5-orch-cutover-flags-false")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit5-fleet-cutover-invent-reject")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit5-lab-orch-scenario-present")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit6-softhsm-ne-hardware")?.status,
    ).toBe("pass");
  });

  it("rejects fleet-cutover / Exit-5-Met invent language", () => {
    expect(claimsFleetCutoverOrExit5MetInvent("Exit 5 Met")).toBe(true);
    expect(
      claimsFleetCutoverOrExit5MetInvent("closesProductionOrchestrationGap=true"),
    ).toBe(true);
    expect(
      claimsFleetCutoverOrExit5MetInvent(
        "lab orch smoke — Exit 5 Not Met; gap remains open",
      ),
    ).toBe(false);
  });
});
