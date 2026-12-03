import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE,
  CRI_TRANSFORM_PQM_LEAF_BIND_ASSURANCE_SLICE,
  bindReadinessToAssurance,
} from "../../../capabilities/pqc_migration";
import { bindReadinessToAssurance as FromMigration } from "../../../migration/readiness/bind-assurance";
import { bindReadinessToAssurance as FromLeaf } from "../../../capabilities/pqc_migration/bind-assurance";
import {
  CRI_TRANSFORM_PQM_LEAF_BIND_ASSURANCE_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_PQM_LEAF_BIND_ASSURANCE_SLICE, () => {
  it("records a reversible PQM bind-assurance leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_PQM_LEAF_BIND_ASSURANCE_SLICE).toBe(fromScanner);
    expect(CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.moduleId).toBe("bind-assurance");
    expect(CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.fromPath).toBe(
      "migration/readiness/bind-assurance.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.toPath).toBe(
      "capabilities/pqc_migration/bind-assurance.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.status).toBe("LEAF_EXTRACT");
    expect(CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.movesPerformed).toBe(true);
    expect(
      CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.massMove).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.reversible).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.mergesDualInventory).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.bindImpliesCutover).toBe(false);
    expect(
      CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.bindAuthorizesProductionMigration,
    ).toBe(false);
    expect(
      CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.bindImpliesProductionReadiness,
    ).toBe(false);
    expect(
      CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.bindImpliesFleetOrchestration,
    ).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_BIND_ASSURANCE.inventsAcceptedRiskOwners).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/pqc_migration and keeps migration path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/pqc_migration/bind-assurance.ts",
    );
    const oldPath = path.join(
      process.cwd(),
      "migration/readiness/bind-assurance.ts",
    );
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function bindReadinessToAssurance/);
    expect(leafSrc).toMatch(/from ["']\.\/readiness-types["']/);
    expect(leafSrc).toMatch(
      /from ["']\.\.\/\.\.\/migration\/assurance\/run["']/,
    );
    expect(leafSrc).toMatch(
      /from ["']\.\.\/\.\.\/migration\/assurance\/verify["']/,
    );
    expect(leafSrc).toMatch(/PASS_WITH_LIMITATIONS/);
    expect(oldSrc).not.toMatch(/from ["']\.\.\/assurance\/run["']/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/pqc_migration\/bind-assurance["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
    // run-demo remains under migration/readiness.
    expect(
      fs.existsSync(path.join(process.cwd(), "migration/readiness/run-demo.ts")),
    ).toBe(true);
  });

  it("preserves before/after behavior: same identity and bind honesty", () => {
    expect(bindReadinessToAssurance).toBe(FromMigration);
    expect(bindReadinessToAssurance).toBe(FromLeaf);
    expect(typeof bindReadinessToAssurance).toBe("function");
  });

  it("records migration→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B78 tip was 573; later slices may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(573);
    const migCap = result.edgeCounts.find(
      (e) => e.from === "migration" && e.to === "capabilities",
    );
    expect((migCap?.count ?? 0)).toBeGreaterThanOrEqual(30);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
