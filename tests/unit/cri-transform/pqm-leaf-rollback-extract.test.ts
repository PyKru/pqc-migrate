import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_PQM_LEAF_EXTRACT_ROLLBACK,
  CRI_TRANSFORM_PQM_LEAF_ROLLBACK_SLICE,
  rollbackGuidance,
} from "../../../capabilities/pqc_migration";
import {
  rollbackGuidance as guidanceFromMigration,
  createMigrationCheckpoint as createFromMigration,
  restoreFromCheckpoint as restoreFromMigration,
} from "../../../migration/rollback";
import {
  rollbackGuidance as guidanceFromLeaf,
  createMigrationCheckpoint as createFromLeaf,
  restoreFromCheckpoint as restoreFromLeaf,
} from "../../../capabilities/pqc_migration/rollback";
import {
  CRI_TRANSFORM_PQM_LEAF_ROLLBACK_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_PQM_LEAF_ROLLBACK_SLICE, () => {
  it("records a reversible PQM rollback leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_PQM_LEAF_ROLLBACK_SLICE).toBe(fromScanner);
    expect(CRI_PQM_LEAF_EXTRACT_ROLLBACK.moduleId).toBe("rollback");
    expect(CRI_PQM_LEAF_EXTRACT_ROLLBACK.fromPath).toBe(
      "migration/rollback/index.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_ROLLBACK.toPath).toBe(
      "capabilities/pqc_migration/rollback.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_ROLLBACK.status).toBe("LEAF_EXTRACT");
    expect(CRI_PQM_LEAF_EXTRACT_ROLLBACK.movesPerformed).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_ROLLBACK.compatibilityReExportAtOldPath).toBe(
      true,
    );
    expect(CRI_PQM_LEAF_EXTRACT_ROLLBACK.massMove).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_ROLLBACK.reversible).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_ROLLBACK.mergesDualInventory).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_ROLLBACK.guidanceImpliesAutomaticRestore).toBe(
      false,
    );
    expect(CRI_PQM_LEAF_EXTRACT_ROLLBACK.restoreImpliesCutover).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_ROLLBACK.destructiveByDefault).toBe(false);
  });

  it("hosts SoT under capabilities/pqc_migration and keeps migration path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/pqc_migration/rollback.ts",
    );
    const oldPath = path.join(process.cwd(), "migration/rollback/index.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function rollbackGuidance/);
    expect(leafSrc).toMatch(/export function createMigrationCheckpoint/);
    expect(leafSrc).toMatch(/export function restoreFromCheckpoint/);
    expect(leafSrc).toMatch(/from ["']\.\.\/\.\.\/core\/crypto["']/);
    expect(leafSrc).toMatch(
      /from ["']\.\.\/\.\.\/migration\/execution["']/,
    );
    expect(oldSrc).not.toMatch(/from ["']\.\.\/\.\.\/core\/crypto["']/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/pqc_migration\/rollback["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and guidance honesty", () => {
    expect(rollbackGuidance).toBe(guidanceFromMigration);
    expect(rollbackGuidance).toBe(guidanceFromLeaf);
    expect(createFromMigration).toBe(createFromLeaf);
    expect(restoreFromMigration).toBe(restoreFromLeaf);

    const guidance = rollbackGuidance("job-b49");
    expect(guidance.destructive).toBe(false);
    expect(guidance.jobId).toBe("job-b49");
    expect(guidance.steps.length).toBeGreaterThan(0);
  });

  it("records migration→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B49 tip was 489; later PQM leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(489);
    const migCap = result.edgeCounts.find(
      (e) => e.from === "migration" && e.to === "capabilities",
    );
    expect((migCap?.count ?? 0)).toBeGreaterThanOrEqual(7);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
