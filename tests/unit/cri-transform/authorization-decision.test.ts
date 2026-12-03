import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_AUTHORIZATION_DECISION_SCHEMA_VERSION,
  createAuthorizationDecision,
  requireExplicitAuthorization,
  toLegacyAuthorizationGate,
  authorizationImpliesProductionCutover,
} from "../../../shared/domain/policy/authorization";
import {
  createAuthorizationDecision as fromCore,
  requireExplicitAuthorization as requireFromCore,
  authorizationImpliesProductionCutover as impliesFromCore,
} from "../../../core/policy-engine/authorization";
import { requireAuthorization } from "../../../core/policy-engine";
import {
  CRI_TRANSFORM_AUTHORIZATION_SLICE,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_AUTHORIZATION_SLICE, () => {
  it("seeds shared/domain/policy/authorization.ts", () => {
    expect(
      fs.existsSync(
        path.join(process.cwd(), "shared/domain/policy/authorization.ts"),
      ),
    ).toBe(true);
  });

  it("creates decisions that never imply production cutover", () => {
    const denied = createAuthorizationDecision({
      action: "mutate-production-crypto-state",
      authorized: false,
      scope: "policy_gate",
    });
    expect(denied.schemaVersion).toBe(CRI_AUTHORIZATION_DECISION_SCHEMA_VERSION);
    expect(authorizationImpliesProductionCutover(denied)).toBe(false);

    const allowed = createAuthorizationDecision({
      action: "mutate-production-crypto-state",
      authorized: true,
      scope: "operator_approval",
      actor: "ops",
      reason: "lab-only rehearsal",
    });
    expect(authorizationImpliesProductionCutover(allowed)).toBe(false);
    requireExplicitAuthorization(allowed);
    expect(() => requireExplicitAuthorization(denied)).toThrow(/Authorization required/);
  });

  it("bridges to legacy AuthorizationGate for existing requireAuthorization", () => {
    const decision = createAuthorizationDecision({
      action: "lab-rehearsal",
      authorized: true,
      actor: "tester",
    });
    const gate = toLegacyAuthorizationGate(decision);
    requireAuthorization(gate);
    expect(gate.action).toBe("lab-rehearsal");
  });

  it("exposes the same helpers via core/policy-engine façade", () => {
    const d = fromCore({ action: "check", authorized: true });
    requireFromCore(d);
    expect(impliesFromCore(d)).toBe(false);
  });

  it("records tip edge growth from core→shared policy façade", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B07 tip was 369; later slices may add more →shared façades.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(369);
    const coreShared = result.edgeCounts.find(
      (e) => e.from === "core" && e.to === "shared",
    );
    expect(coreShared?.count).toBeGreaterThanOrEqual(7);
  });
});
