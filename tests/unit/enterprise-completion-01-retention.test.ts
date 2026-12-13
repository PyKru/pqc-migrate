/**
 * COMPLETION-01 P1 retention — SoftHSM/Met/orch/READY/T05 aggregate honesty.
 */
import { describe, expect, it } from "vitest";
import {
  assertSoftHsmHonestyFloor,
  assertExitMetSealsHonestyFloor,
  assertBoundaryPolicySealsHonestyFloor,
  assertExit5OpsGapAnalysisHonestyFloor,
  verifyMaturityExitClaims,
} from "../../core/security-assessment/maturity-exit-claims";

describe("CRI-ENTERPRISE-COMPLETION-01 retention", () => {
  it("keeps SoftHSM≠hardware · Met seals · boundary · ops-gap floors", async () => {
    expect(assertSoftHsmHonestyFloor()).toBe(true);
    expect(assertBoundaryPolicySealsHonestyFloor()).toBe(true);
    expect(assertExit5OpsGapAnalysisHonestyFloor()).toBe(true);
    const report = await verifyMaturityExitClaims();
    expect(assertExitMetSealsHonestyFloor(report)).toBe(true);
    expect(report.claimsExit5Met).toBe(false);
    expect(report.claimsExit6Met).toBe(false);
    expect(report.claimsAllSixExitsMet).toBe(false);
    expect(report.summary.fail).toBe(0);
    const gap = report.checks.find((c) => c.id === "exit5-orch-gap-open");
    expect(gap?.status).toBe("pass");
    const soft = report.checks.find((c) => c.id === "exit6-softhsm-ne-hardware");
    expect(soft?.status).toBe("pass");
  });
});
