/**
 * CRI-ENTERPRISE-TRANSFORM-03 — maturity exit claim verifier.
 * Extends TRANSFORM-01/02 + EXIT5-LAB-ORCH-EVIDENCE-01 honesty locks.
 */
import { describe, expect, it } from "vitest";
import {
  claimsFleetCutoverOrExit5MetInvent,
  claimsOpsSoakCompleteInvent,
  verifyMaturityExitClaims,
} from "../../core/security-assessment/maturity-exit-claims";

describe("CRI-ENTERPRISE-TRANSFORM-03 maturity exit claims", () => {
  it("passes honesty locks without sealing Exits 5–6 or all-six Met", async () => {
    const report = await verifyMaturityExitClaims(process.cwd());
    expect(report.mission).toBe("CRI-ENTERPRISE-TRANSFORM-03");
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
    expect(
      report.checks.find((c) => c.id === "exit6-ready-forbidden-invent")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit6-auto-replace-forbidden-cite")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit6-lab-cadence-ne-ops-soak")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit6-ops-soak-invent-reject")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit1-pkcs12-lab-hygiene")?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit6-reassess-evidence-schema")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "cbom-ex-035-cycle-id")?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "transform-02-docs-present")?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "transform-03-docs-present")?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "authz-decision-ne-cutover")?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit5-stage-name-ne-cutover")
        ?.status,
    ).toBe("pass");
    expect(
      report.checks.find((c) => c.id === "exit5-assurance-ne-met-docs")
        ?.status,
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

  it("rejects ops soak complete invent; honesty lab≠ops phrases stay non-invent", () => {
    expect(claimsOpsSoakCompleteInvent("ops soak complete")).toBe(true);
    expect(claimsOpsSoakCompleteInvent("operational soak complete")).toBe(true);
    expect(claimsOpsSoakCompleteInvent("org ops soak complete")).toBe(true);
    expect(
      claimsOpsSoakCompleteInvent("lab cadence ≠ org ops soak"),
    ).toBe(false);
    expect(
      claimsOpsSoakCompleteInvent(
        "lab reassess cadence ≠ org operational soak",
      ),
    ).toBe(false);
  });
});
