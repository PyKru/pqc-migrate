/**
 * CRI-ENTERPRISE-TRANSFORM-02 — authorization honesty hardening.
 *
 * Unauthorized production-mutate gates refuse; authorized decisions still do
 * not imply production cutover / Exit 5–6 Met.
 */
import { describe, expect, it } from "vitest";
import {
  authorizationImpliesProductionCutover,
  createAuthorizationDecision,
  requireExplicitAuthorization,
  requireAuthorization,
  toLegacyAuthorizationGate,
} from "../../core/policy-engine";

describe("CRI-ENTERPRISE-TRANSFORM-02 authz honesty", () => {
  it("refuses unauthorized production-mutate decisions", () => {
    const decision = createAuthorizationDecision({
      action: "mutate-production-crypto-state",
      authorized: false,
      scope: "operator_approval",
      reason: "lab dry-run only",
    });
    expect(() => requireExplicitAuthorization(decision)).toThrow(
      /Authorization required/,
    );
    expect(() =>
      requireAuthorization(toLegacyAuthorizationGate(decision)),
    ).toThrow(/Authorization required/);
    expect(authorizationImpliesProductionCutover(decision)).toBe(false);
  });

  it("authorized decision still does not imply production cutover", () => {
    const decision = createAuthorizationDecision({
      action: "mutate-production-crypto-state",
      authorized: true,
      scope: "operator_approval",
      actor: "lab-operator",
      reason: "explicit lab approval — not fleet cutover",
    });
    expect(() => requireExplicitAuthorization(decision)).not.toThrow();
    expect(authorizationImpliesProductionCutover(decision)).toBe(false);
    expect(decision.authorized).toBe(true);
  });
});
