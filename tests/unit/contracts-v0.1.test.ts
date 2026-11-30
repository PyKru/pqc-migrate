import { describe, expect, it } from "vitest";
import { DEFAULT_WEIGHTS } from "../../migration/assessment";
import { ORCHESTRATOR_STAGES } from "../../migration/orchestration/orchestrator";
import { PHASE_META, MIGRATION_PHASES } from "../../core/policy-engine";
import { can, type Role } from "../../core/rbac";
import { readFileSync } from "node:fs";
import path from "node:path";

/**
 * Locks normative values documented in CONTRACTS.md.
 * If you change these, update CONTRACTS.md in the same commit.
 */
describe("CONTRACTS.md v0.1.0 locks", () => {
  it("freezes default risk weights", () => {
    expect(DEFAULT_WEIGHTS).toEqual({
      rsaDependency: 0.25,
      sensitivity: 0.2,
      keySizePenalty: 0.15,
      exposureHint: 0.15,
      complexity: 0.1,
      hndlLifetime: 0.15,
    });
  });

  it("documents risk category thresholds in CONTRACTS", () => {
    const body = readFileSync(
      path.resolve(__dirname, "../../CONTRACTS.md"),
      "utf8",
    );
    expect(body).toContain("critical≥85");
    expect(body).toContain("confidence: ConfidenceLevel");
  });

  it("freezes orchestrator stage order", () => {
    expect(ORCHESTRATOR_STAGES).toEqual([
      "discovery",
      "assessment",
      "planning",
      "compatibility-testing",
      "staging",
      "canary",
      "production-rollout",
      "verification",
      "legacy-retirement",
    ]);
  });

  it("freezes migration phases and wrap emissions", () => {
    expect([...MIGRATION_PHASES]).toEqual([
      "rsa-legacy",
      "hybrid-dual",
      "pq-primary",
      "pq-only",
    ]);
    expect(PHASE_META["rsa-legacy"]).toMatchObject({
      emitsRsaWrap: true,
      emitsPqWrap: false,
      mayBreakRsaOnlyClients: false,
    });
    expect(PHASE_META["hybrid-dual"]).toMatchObject({
      emitsRsaWrap: true,
      emitsPqWrap: true,
    });
    expect(PHASE_META["pq-only"]).toMatchObject({
      emitsRsaWrap: false,
      emitsPqWrap: true,
      mayBreakRsaOnlyClients: true,
    });
  });

  it("freezes RBAC matrix highlights", () => {
    const roles: Role[] = ["viewer", "operator", "approver", "admin"];
    const principals = roles.map((role) => ({
      id: role,
      displayName: role,
      role,
    }));
    expect(can(principals[0], "discover")).toBe(true);
    expect(can(principals[0], "migration.execute")).toBe(false);
    expect(can(principals[1], "migration.simulate")).toBe(true);
    expect(can(principals[1], "migration.execute")).toBe(false);
    expect(can(principals[2], "migration.execute")).toBe(true);
    expect(can(principals[2], "policy.write")).toBe(false);
    expect(can(principals[3], "policy.write")).toBe(true);
    expect(can(principals[3], "keys.rotate")).toBe(true);
  });

  it("keeps CONTRACTS.md and api-contract.json present", () => {
    const root = path.resolve(__dirname, "../..");
    expect(readFileSync(path.join(root, "CONTRACTS.md"), "utf8")).toContain(
      "Normative for v0.1.0",
    );
    const api = JSON.parse(
      readFileSync(path.join(root, "integrations/api-contract.json"), "utf8"),
    ) as { version: string; compatibility: string };
    expect(api.version).toBe("0.1.0");
    expect(api.compatibility).toContain("additive-only");
  });
});
