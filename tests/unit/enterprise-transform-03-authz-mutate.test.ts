/**
 * CRI-ENTERPRISE-TRANSFORM-03 — mutate-path AuthorizationDecision / exact-YES.
 *
 * Soft tokens refuse; authorized Decision never implies production cutover;
 * Exit 5/6 Met seals stay false.
 */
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
} from "../../capabilities/pqc_migration";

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
});
