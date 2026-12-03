import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_PQM_LEAF_EXTRACT_TARGETS,
  CRI_TRANSFORM_PQM_LEAF_TARGETS_SLICE,
  planTargetMigration,
} from "../../../capabilities/pqc_migration";
import {
  planTargetMigration as planFromMigration,
  migrationStatusFromOrchestrator as statusFromMigration,
} from "../../../migration/workflows/targets";
import {
  planTargetMigration as planFromLeaf,
  migrationStatusFromOrchestrator as statusFromLeaf,
} from "../../../capabilities/pqc_migration/targets";
import {
  CRI_TRANSFORM_PQM_LEAF_TARGETS_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_PQM_LEAF_TARGETS_SLICE, () => {
  it("records a reversible PQM targets leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_PQM_LEAF_TARGETS_SLICE).toBe(fromScanner);
    expect(CRI_PQM_LEAF_EXTRACT_TARGETS.moduleId).toBe("targets");
    expect(CRI_PQM_LEAF_EXTRACT_TARGETS.fromPath).toBe(
      "migration/workflows/targets.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_TARGETS.toPath).toBe(
      "capabilities/pqc_migration/targets.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_TARGETS.status).toBe("LEAF_EXTRACT");
    expect(CRI_PQM_LEAF_EXTRACT_TARGETS.movesPerformed).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_TARGETS.compatibilityReExportAtOldPath).toBe(
      true,
    );
    expect(CRI_PQM_LEAF_EXTRACT_TARGETS.massMove).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_TARGETS.reversible).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_TARGETS.mergesDualInventory).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_TARGETS.planningImpliesCutover).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_TARGETS.autoReplaceProductionCerts).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_TARGETS.hybridRole).toBe("transition-only");
  });

  it("hosts SoT under capabilities/pqc_migration and keeps migration path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/pqc_migration/targets.ts",
    );
    const oldPath = path.join(process.cwd(), "migration/workflows/targets.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function planTargetMigration/);
    expect(leafSrc).toMatch(/autoReplaceProductionCerts: false/);
    expect(leafSrc).toMatch(/from ["']\.\/destination-profile["']/);
    expect(oldSrc).not.toMatch(/from ["']\.\.\/planning\/destination-profile["']/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/pqc_migration\/targets["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and planning honesty", () => {
    expect(planTargetMigration).toBe(planFromMigration);
    expect(planTargetMigration).toBe(planFromLeaf);
    expect(statusFromMigration).toBe(statusFromLeaf);

    const cert = planTargetMigration("certificate");
    expect(cert.autoReplaceProductionCerts).toBe(false);
    expect(cert.hybridRole).toBe("transition-only");
    expect(cert.preservesOriginal).toBe(true);
    expect(cert.dryRun).toBe(true);
  });

  it("records migration→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B52 tip was 495; later PQM leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(495);
    const migCap = result.edgeCounts.find(
      (e) => e.from === "migration" && e.to === "capabilities",
    );
    expect((migCap?.count ?? 0)).toBeGreaterThanOrEqual(10);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
    expect(result.missingSot).toEqual([]);
  });
});
