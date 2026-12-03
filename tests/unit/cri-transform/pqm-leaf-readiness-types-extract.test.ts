import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_PQM_LEAF_EXTRACT_READINESS_TYPES,
  CRI_TRANSFORM_PQM_LEAF_READINESS_TYPES_SLICE,
} from "../../../capabilities/pqc_migration";
import type {
  MigrationReadinessReport as ReportFromMigration,
  ReadinessArea as AreaFromMigration,
} from "../../../migration/readiness/types";
import type {
  MigrationReadinessReport as ReportFromLeaf,
  ReadinessArea as AreaFromLeaf,
} from "../../../capabilities/pqc_migration/readiness-types";
import {
  CRI_TRANSFORM_PQM_LEAF_READINESS_TYPES_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_PQM_LEAF_READINESS_TYPES_SLICE, () => {
  it("records a reversible PQM readiness-types leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_PQM_LEAF_READINESS_TYPES_SLICE).toBe(fromScanner);
    expect(CRI_PQM_LEAF_EXTRACT_READINESS_TYPES.moduleId).toBe(
      "readiness-types",
    );
    expect(CRI_PQM_LEAF_EXTRACT_READINESS_TYPES.fromPath).toBe(
      "migration/readiness/types.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_READINESS_TYPES.toPath).toBe(
      "capabilities/pqc_migration/readiness-types.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_READINESS_TYPES.status).toBe("LEAF_EXTRACT");
    expect(CRI_PQM_LEAF_EXTRACT_READINESS_TYPES.movesPerformed).toBe(true);
    expect(
      CRI_PQM_LEAF_EXTRACT_READINESS_TYPES.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_READINESS_TYPES.massMove).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_READINESS_TYPES.reversible).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_READINESS_TYPES.mergesDualInventory).toBe(
      false,
    );
    expect(
      CRI_PQM_LEAF_EXTRACT_READINESS_TYPES.typesImplyProductionReadiness,
    ).toBe(false);
    expect(
      CRI_PQM_LEAF_EXTRACT_READINESS_TYPES.typesImplyFleetOrchestration,
    ).toBe(false);
  });

  it("hosts SoT under capabilities/pqc_migration and keeps migration path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/pqc_migration/readiness-types.ts",
    );
    const oldPath = path.join(process.cwd(), "migration/readiness/types.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export type ReadinessArea/);
    expect(leafSrc).toMatch(/export interface MigrationReadinessReport/);
    expect(leafSrc).toMatch(/Not fleet orchestration; not production readiness/);
    expect(oldSrc).not.toMatch(/export interface MigrationReadinessReport/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/pqc_migration\/readiness-types["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
    // Demo runners stay under migration/readiness.
    expect(
      fs.existsSync(path.join(process.cwd(), "migration/readiness/run-demo.ts")),
    ).toBe(true);
    expect(
      fs.existsSync(
        path.join(process.cwd(), "migration/readiness/bind-assurance.ts"),
      ),
    ).toBe(true);
  });

  it("preserves type surface identity across façade / leaf / migration path", () => {
    type _AreaCheck = AreaFromMigration extends AreaFromLeaf
      ? AreaFromLeaf extends AreaFromMigration
        ? true
        : never
      : never;
    type _ReportCheck = ReportFromMigration extends ReportFromLeaf
      ? ReportFromLeaf extends ReportFromMigration
        ? true
        : never
      : never;
    const areaOk: _AreaCheck = true;
    const reportOk: _ReportCheck = true;
    expect(areaOk).toBe(true);
    expect(reportOk).toBe(true);
  });

  it("records migration→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B53 tip was 496; later PQM leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(496);
    const migCap = result.edgeCounts.find(
      (e) => e.from === "migration" && e.to === "capabilities",
    );
    expect((migCap?.count ?? 0)).toBeGreaterThanOrEqual(11);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
