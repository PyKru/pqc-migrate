import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_PQM_LEAF_EXTRACT_RECOVERY,
  CRI_TRANSFORM_PQM_LEAF_RECOVERY_SLICE,
  verifyCheckpointRestore,
} from "../../../capabilities/pqc_migration";
import {
  backupRecoveryState as backupFromMigration,
  verifyCheckpointRestore as verifyFromMigration,
  interruptedJobExists as existsFromMigration,
} from "../../../migration/recovery";
import {
  backupRecoveryState as backupFromLeaf,
  verifyCheckpointRestore as verifyFromLeaf,
  interruptedJobExists as existsFromLeaf,
} from "../../../capabilities/pqc_migration/recovery";
import {
  CRI_TRANSFORM_PQM_LEAF_RECOVERY_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_PQM_LEAF_RECOVERY_SLICE, () => {
  it("records a reversible PQM recovery leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_PQM_LEAF_RECOVERY_SLICE).toBe(fromScanner);
    expect(CRI_PQM_LEAF_EXTRACT_RECOVERY.moduleId).toBe("recovery");
    expect(CRI_PQM_LEAF_EXTRACT_RECOVERY.fromPath).toBe(
      "migration/recovery/index.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_RECOVERY.toPath).toBe(
      "capabilities/pqc_migration/recovery.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_RECOVERY.status).toBe("LEAF_EXTRACT");
    expect(CRI_PQM_LEAF_EXTRACT_RECOVERY.movesPerformed).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_RECOVERY.compatibilityReExportAtOldPath).toBe(
      true,
    );
    expect(CRI_PQM_LEAF_EXTRACT_RECOVERY.massMove).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_RECOVERY.reversible).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_RECOVERY.mergesDualInventory).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_RECOVERY.recoveryImpliesCutover).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_RECOVERY.destructiveByDefault).toBe(false);
  });

  it("hosts SoT under capabilities/pqc_migration and keeps migration path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/pqc_migration/recovery.ts",
    );
    const oldPath = path.join(process.cwd(), "migration/recovery/index.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function backupRecoveryState/);
    expect(leafSrc).toMatch(/export function verifyCheckpointRestore/);
    expect(leafSrc).toMatch(/from ["']\.\/rollback["']/);
    expect(leafSrc).toMatch(
      /from ["']\.\.\/\.\.\/migration\/orchestration\/orchestrator["']/,
    );
    expect(oldSrc).not.toMatch(/from ["']\.\.\/orchestration\/orchestrator["']/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/pqc_migration\/recovery["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and recovery honesty", () => {
    expect(verifyCheckpointRestore).toBe(verifyFromMigration);
    expect(verifyCheckpointRestore).toBe(verifyFromLeaf);
    expect(backupFromMigration).toBe(backupFromLeaf);
    expect(existsFromMigration).toBe(existsFromLeaf);
    expect(typeof verifyCheckpointRestore).toBe("function");
  });

  it("records migration→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B51 tip was 493; later PQM leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(493);
    const migCap = result.edgeCounts.find(
      (e) => e.from === "migration" && e.to === "capabilities",
    );
    expect((migCap?.count ?? 0)).toBeGreaterThanOrEqual(9);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
