/**
 * CRI-ENTERPRISE-TRANSFORM-04 — authz decision tip-floor densify.
 */
import { describe, expect, it } from "vitest";
import { assertAuthzDecisionHonestyFloor } from "../../core/security-assessment/maturity-exit-claims";

describe("CRI-ENTERPRISE-TRANSFORM-04 authz decision tip floor", () => {
  it("passes live refuse-unauthorized · exact-YES · ≠cutover", () => {
    expect(assertAuthzDecisionHonestyFloor()).toBe(true);
  });

  it("fails when soft-token invent would authorize (adversarial)", () => {
    // Soft "yes" must stay unauthorized; invent path forces floor false.
    expect(
      assertAuthzDecisionHonestyFloor({
        inventAuthorizedImpliesCutover: true,
      }),
    ).toBe(false);
  });
});
