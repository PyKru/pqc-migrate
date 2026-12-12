/**
 * CRI-ENTERPRISE-TRANSFORM-03 — mutate-path AuthorizationDecision / exact-YES.
 * CRI-EXIT6-LAB-CADENCE-HONESTY-01 — `planTargetMigration` Decision parity.
 * CRI-AUTHZ-MUTATE-EDGE-DENSITY-01 — adversarial edges + targets source lock.
 *
 * Soft tokens refuse; authorized Decision never implies production cutover;
 * Exit 5/6 Met seals stay false.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  AUTHORIZE_MUTATE_TOKEN,
  authorizationImpliesProductionCutover,
  requireMutateAuthorization,
  resolveMutateAuthorization,
} from "../../core/policy-engine";
import {
  createOrchestratorJob,
  CRI_PQM_LEAF_EXTRACT_ORCHESTRATION,
  planTargetMigration,
  type MigrationTargetKind,
} from "../../capabilities/pqc_migration";

const ALL_TARGET_KINDS: MigrationTargetKind[] = [
  "application-envelope",
  "database-tde",
  "backup-kek",
  "cloud-kms",
  "certificate",
  "tls-terminator",
];

describe("CRI-ENTERPRISE-TRANSFORM-03 authz mutate wiring", () => {
  it("refuses soft authorize tokens on mutate resolve", () => {
    for (const soft of ["yes", "true", "1", "Yes", " YES "]) {
      const d = resolveMutateAuthorization({
        action: "orchestrator.execute",
        authorizeToken: soft,
      });
      expect(d.authorized).toBe(false);
      expect(() =>
        requireMutateAuthorization({
          action: "orchestrator.execute",
          authorizeToken: soft,
        }),
      ).toThrow(/Authorization required/);
    }
  });

  it("accepts exact YES and still does not imply cutover", () => {
    const d = requireMutateAuthorization({
      action: "orchestrator.execute",
      authorizeToken: AUTHORIZE_MUTATE_TOKEN,
      actor: "lab-operator",
    });
    expect(d.authorized).toBe(true);
    expect(d.schemaVersion).toMatch(/^cri-authorization-decision-/);
    expect(authorizationImpliesProductionCutover(d)).toBe(false);
    expect(
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.orchestrationImpliesCutover,
    ).toBe(false);
  });

  it("createOrchestratorJob refuses soft token non-dry-run", () => {
    expect(() =>
      createOrchestratorJob({
        dryRun: false,
        authorizeToken: "yes",
      }),
    ).toThrow(/Authorization required/);
  });

  it("createOrchestratorJob accepts exact YES without claiming cutover", () => {
    const job = createOrchestratorJob({
      dryRun: false,
      authorizeToken: AUTHORIZE_MUTATE_TOKEN,
      actor: "lab-operator",
    });
    expect(job.authorized).toBe(true);
    expect(job.dryRun).toBe(false);
    expect(
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.closesProductionOrchestrationGap,
    ).toBe(false);
    expect(
      CRI_PQM_LEAF_EXTRACT_ORCHESTRATION.orchestrationAuthorizesProductionMigration,
    ).toBe(false);
  });

  it("boolean authorize path still works for non-dry-run", () => {
    const job = createOrchestratorJob({
      dryRun: false,
      authorize: true,
      actor: "lab-operator",
    });
    expect(job.authorized).toBe(true);
  });

  it("planTargetMigration dry-run stays authorization-free", () => {
    const plan = planTargetMigration("certificate");
    expect(plan.dryRun).toBe(true);
    expect(plan.requiresAuthorization).toBe(false);
    expect(plan.autoReplaceProductionCerts).toBe(false);
  });

  it("planTargetMigration refuses unauthorized and soft-token non-dry-run", () => {
    expect(() =>
      planTargetMigration("certificate", {
        dryRun: false,
        authorize: false,
      }),
    ).toThrow(/Authorization required/);
    for (const soft of ["yes", "true", "1", "Yes"]) {
      expect(() =>
        planTargetMigration("tls-terminator", {
          dryRun: false,
          authorizeToken: soft,
        }),
      ).toThrow(/Authorization required/);
    }
  });

  it("planTargetMigration accepts exact YES / boolean without cutover or auto-replace", () => {
    const yesPlan = planTargetMigration("application-envelope", {
      dryRun: false,
      authorizeToken: AUTHORIZE_MUTATE_TOKEN,
      actor: "lab-operator",
    });
    expect(yesPlan.dryRun).toBe(false);
    expect(yesPlan.requiresAuthorization).toBe(true);
    expect(yesPlan.autoReplaceProductionCerts).toBe(false);
    expect(yesPlan.hybridRole).toBe("transition-only");

    const boolPlan = planTargetMigration("database-tde", {
      dryRun: false,
      authorize: true,
      actor: "lab-operator",
    });
    expect(boolPlan.dryRun).toBe(false);
    expect(boolPlan.autoReplaceProductionCerts).toBe(false);
  });

  it("confused deputy: authorize true + soft authorizeToken still refuses", () => {
    expect(() =>
      planTargetMigration("certificate", {
        dryRun: false,
        authorize: true,
        authorizeToken: "yes",
      }),
    ).toThrow(/Authorization required/);
  });

  it("whitespace / empty authorizeToken refuses on planTargetMigration", () => {
    for (const soft of [" YES ", "YES\n", ""]) {
      expect(() =>
        planTargetMigration("backup-kek", {
          dryRun: false,
          authorizeToken: soft,
        }),
      ).toThrow(/Authorization required/);
    }
  });

  it("soft-refuse covers every MigrationTargetKind", () => {
    for (const kind of ALL_TARGET_KINDS) {
      expect(() =>
        planTargetMigration(kind, {
          dryRun: false,
          authorizeToken: "yes",
        }),
      ).toThrow(/Authorization required/);
    }
  });

  it("targets.ts SoT no longer imports requireAuthorization", () => {
    const src = readFileSync(
      path.join(
        process.cwd(),
        "capabilities/pqc_migration/targets.ts",
      ),
      "utf8",
    );
    expect(src).not.toMatch(/\brequireAuthorization\b/);
    expect(src).toMatch(/\brequireMutateAuthorization\b/);
  });
});
