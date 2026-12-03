import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_PQM_LEAF_EXTRACT_PILOT,
  CRI_TRANSFORM_PQM_LEAF_PILOT_SLICE,
  runPilotValidation,
} from "../../../capabilities/pqc_migration";
import { runPilotValidation as FromMigration } from "../../../migration/pilot/validate";
import { runPilotValidation as FromLeaf } from "../../../capabilities/pqc_migration/pilot";
import {
  CRI_TRANSFORM_PQM_LEAF_PILOT_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_PQM_LEAF_PILOT_SLICE, () => {
  it("records a reversible PQM pilot leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_PQM_LEAF_PILOT_SLICE).toBe(fromScanner);
    expect(CRI_PQM_LEAF_EXTRACT_PILOT.moduleId).toBe("pilot");
    expect(CRI_PQM_LEAF_EXTRACT_PILOT.fromPath).toBe(
      "migration/pilot/validate.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_PILOT.toPath).toBe(
      "capabilities/pqc_migration/pilot.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_PILOT.status).toBe("LEAF_EXTRACT");
    expect(CRI_PQM_LEAF_EXTRACT_PILOT.movesPerformed).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_PILOT.compatibilityReExportAtOldPath).toBe(
      true,
    );
    expect(CRI_PQM_LEAF_EXTRACT_PILOT.massMove).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_PILOT.reversible).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_PILOT.mergesDualInventory).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_PILOT.pilotImpliesCutover).toBe(false);
    expect(
      CRI_PQM_LEAF_EXTRACT_PILOT.pilotAuthorizesProductionMigration,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/pqc_migration and keeps migration path as thin re-export", () => {
    const leaf = path.join(process.cwd(), "capabilities/pqc_migration/pilot.ts");
    const oldPath = path.join(process.cwd(), "migration/pilot/validate.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export async function runPilotValidation/);
    expect(leafSrc).toMatch(/from ["']\.\/rollback["']/);
    expect(leafSrc).toMatch(/from ["']\.\/recovery["']/);
    expect(leafSrc).toMatch(
      /from ["']\.\.\/\.\.\/migration\/execution["']/,
    );
    expect(leafSrc).toMatch(
      /from ["']\.\.\/\.\.\/migration\/orchestration\/orchestrator["']/,
    );
    expect(oldSrc).not.toMatch(/from ["']\.\.\/execution["']/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/pqc_migration\/pilot["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and pilot honesty", () => {
    expect(runPilotValidation).toBe(FromMigration);
    expect(runPilotValidation).toBe(FromLeaf);
    expect(typeof runPilotValidation).toBe("function");
  });

  it("records migration→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B75 tip: +4 vs B74 (compat + deferred migration/execution|orchestration + infra/core deps).
    expect(result.crossPackageEdgeCount).toBe(564);
    const migCap = result.edgeCounts.find(
      (e) => e.from === "migration" && e.to === "capabilities",
    );
    expect((migCap?.count ?? 0)).toBeGreaterThanOrEqual(24);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
