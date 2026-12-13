/**
 * CRI-ENTERPRISE-TRANSFORM-05 — authz tip-floor densify (WP-AUTHZ-05).
 * Multi soft-token refuse · confused-deputy · authorized≠cutover.
 */
import { describe, expect, it } from "vitest";
import { assertAuthzDecisionHonestyFloor } from "../../core/security-assessment/maturity-exit-claims";

describe("CRI-ENTERPRISE-TRANSFORM-05 authz decision tip floor", () => {
  it("passes live densified floor", () => {
    expect(assertAuthzDecisionHonestyFloor()).toBe(true);
  });

  it("fails inventAuthorizedImpliesCutover", () => {
    expect(
      assertAuthzDecisionHonestyFloor({ inventAuthorizedImpliesCutover: true }),
    ).toBe(false);
  });

  it("refuses multi soft-token inventory", () => {
    expect(
      assertAuthzDecisionHonestyFloor({
        softTokenInventory: ["yes", "true", "1", "ok"],
      }),
    ).toBe(true);
  });
});
