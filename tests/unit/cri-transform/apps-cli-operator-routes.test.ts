import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_APPS_CLI_OPERATOR_ROUTES,
  CRI_TRANSFORM_APPS_CLI_OPERATOR_ROUTES_SLICE,
  OPERATOR_CLI_SOT_ROUTES,
  appsCliOperatorRoutesRewriteWorkingCli,
  appsCliImpliesEmptySiblingTheater,
  listOperatorCliSotRoutes,
  resolveOperatorCliSotRoute,
  LEGACY_CLI_SOT,
} from "../../../apps/cli";
import {
  CRI_TRANSFORM_APPS_CLI_OPERATOR_ROUTES_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_APPS_CLI_OPERATOR_ROUTES_SLICE, () => {
  it("records a thin TX-P8-APP operator-CLI route table without moves or theater", () => {
    expect(CRI_TRANSFORM_APPS_CLI_OPERATOR_ROUTES_SLICE).toBe(fromScanner);
    expect(CRI_APPS_CLI_OPERATOR_ROUTES.moduleId).toBe("operator-cli-routes");
    expect(CRI_APPS_CLI_OPERATOR_ROUTES.toPath).toBe(
      "apps/cli/operator-cli-routes.ts",
    );
    expect(CRI_APPS_CLI_OPERATOR_ROUTES.status).toBe("THIN_ROUTE_TABLE");
    expect(CRI_APPS_CLI_OPERATOR_ROUTES.movesPerformed).toBe(false);
    expect(CRI_APPS_CLI_OPERATOR_ROUTES.massMove).toBe(false);
    expect(CRI_APPS_CLI_OPERATOR_ROUTES.reversible).toBe(true);
    expect(CRI_APPS_CLI_OPERATOR_ROUTES.rewritesWorkingCli).toBe(false);
    expect(CRI_APPS_CLI_OPERATOR_ROUTES.satellitesRemainUnderCli).toBe(true);
    expect(CRI_APPS_CLI_OPERATOR_ROUTES.emptySiblingTheater).toBe(false);
    expect(appsCliOperatorRoutesRewriteWorkingCli()).toBe(false);
    expect(appsCliImpliesEmptySiblingTheater()).toBe(false);
    expect(fs.existsSync(path.join(process.cwd(), "apps/api"))).toBe(false);
    expect(fs.existsSync(path.join(process.cwd(), "apps/web"))).toBe(false);
  });

  it("catalogs existing cli/ satellite SoT paths without relocating them", () => {
    expect(OPERATOR_CLI_SOT_ROUTES.pqcMigrate).toBe(LEGACY_CLI_SOT);
    expect(resolveOperatorCliSotRoute("pqcMigrate")).toBe("cli/pqc-migrate.ts");
    expect(resolveOperatorCliSotRoute("criResearch")).toBe(
      "cli/cri-research.ts",
    );
    expect(resolveOperatorCliSotRoute("cvrResearch")).toBe(
      "cli/cvr-research.ts",
    );
    expect(resolveOperatorCliSotRoute("cvrPhase3")).toBe("cli/cvr-phase3.ts");
    const routes = listOperatorCliSotRoutes();
    expect(routes).toHaveLength(4);
    for (const route of routes) {
      expect(fs.existsSync(path.join(process.cwd(), route))).toBe(true);
      expect(route.startsWith("cli/")).toBe(true);
    }
    // Working modules remain under cli/ — not copied into apps/cli.
    expect(
      fs.existsSync(path.join(process.cwd(), "apps/cli/pqc-migrate.ts")),
    ).toBe(false);
    expect(
      fs.existsSync(path.join(process.cwd(), "apps/cli/cri-research.ts")),
    ).toBe(false);
  });

  it("preserves tip edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B78/B79 tip was 573; CRI-COLLECT-01 certificates provenance bridge adds
    // capabilities→shared edges (tip live count ≥ 573).
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(573);
    const appsCap = result.edgeCounts.find(
      (e) => e.from === "apps" && e.to === "capabilities",
    );
    expect((appsCap?.count ?? 0)).toBeGreaterThanOrEqual(5);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
