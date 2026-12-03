import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_PQM_LEAF_EXTRACT_PLANNING,
  CRI_TRANSFORM_PQM_LEAF_PLANNING_SLICE,
  planFromAssessment,
  planningImpliesExecution,
  pqmFacadeAuthorizesProductionMigration,
} from "../../../capabilities/pqc_migration";
import { planFromAssessment as fromMigration } from "../../../migration/planning";
import { planFromAssessment as fromLeaf } from "../../../capabilities/pqc_migration/planning";
import { assessDiscovery } from "../../../capabilities/pqc_migration/assessment";
import type { DiscoveryReport } from "../../../migration/discovery";
import {
  CRI_TRANSFORM_PQM_LEAF_PLANNING_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

function emptyDiscovery(): DiscoveryReport {
  return {
    scannedAt: "2026-01-01T00:00:00.000Z",
    rootPath: "/tmp",
    readOnly: true,
    dependencies: [],
    summary: {
      total: 0,
      rsaCount: 0,
      eccCount: 0,
      tlsHints: 0,
      highPriority: 0,
      codeSigning: 0,
      apiAuth: 0,
      database: 0,
      caInfrastructure: 0,
    },
  };
}

describe(CRI_TRANSFORM_PQM_LEAF_PLANNING_SLICE, () => {
  it("records a reversible PQM planning leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_PQM_LEAF_PLANNING_SLICE).toBe(fromScanner);
    expect(CRI_PQM_LEAF_EXTRACT_PLANNING.moduleId).toBe("planning");
    expect(CRI_PQM_LEAF_EXTRACT_PLANNING.fromPath).toBe(
      "migration/planning/index.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_PLANNING.toPath).toBe(
      "capabilities/pqc_migration/planning.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_PLANNING.status).toBe("LEAF_EXTRACT");
    expect(CRI_PQM_LEAF_EXTRACT_PLANNING.movesPerformed).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_PLANNING.compatibilityReExportAtOldPath).toBe(
      true,
    );
    expect(CRI_PQM_LEAF_EXTRACT_PLANNING.massMove).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_PLANNING.reversible).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_PLANNING.mergesDualInventory).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_PLANNING.planningImpliesExecution).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_PLANNING.planningImpliesCutover).toBe(false);
  });

  it("hosts SoT under capabilities/pqc_migration and keeps migration path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/pqc_migration/planning.ts",
    );
    const oldPath = path.join(process.cwd(), "migration/planning/index.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function planFromAssessment/);
    expect(leafSrc).toMatch(/never auto-replace production certs/i);
    expect(leafSrc).toMatch(/does not un-leak past harvests/i);
    expect(leafSrc).toMatch(/from ["']\.\/destination-profile["']/);
    expect(leafSrc).toMatch(/from ["']\.\/historical-playbook["']/);
    expect(oldSrc).not.toMatch(/export function planFromAssessment/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/pqc_migration\/planning["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and planning ≠ cutover honesty", () => {
    expect(planFromAssessment).toBe(fromMigration);
    expect(planFromAssessment).toBe(fromLeaf);

    const discovery = emptyDiscovery();
    const assessment = assessDiscovery(discovery);
    const plan = planFromAssessment(discovery, assessment);
    expect(plan.hybridRole).toBe("transition-only");
    expect(plan.destinationProfile.kem).toBe("ML-KEM-768");
    expect(plan.cutoverWaves.every((w) => w.autoReplaceCerts === false)).toBe(
      true,
    );
    expect(plan.checkpoints.some((c) => /never auto-replace/i.test(c))).toBe(
      true,
    );
    expect(
      plan.notes.some((n) => /does not un-leak past harvests/i.test(n)),
    ).toBe(true);
    expect(planningImpliesExecution()).toBe(false);
    expect(pqmFacadeAuthorizesProductionMigration()).toBe(false);

    const facadeSrc = fs.readFileSync(
      path.join(process.cwd(), "capabilities/pqc_migration/index.ts"),
      "utf8",
    );
    expect(facadeSrc).not.toMatch(/from ["'].*migration\/execution/);
    expect(facadeSrc).not.toMatch(/migrateLegacyBlob/);
  });

  it("records migration→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B46 tip: +2 vs B45 (migration→capabilities planning compat; façade retarget offsets some).
    expect(result.crossPackageEdgeCount).toBe(483);
    const migCap = result.edgeCounts.find(
      (e) => e.from === "migration" && e.to === "capabilities",
    );
    expect((migCap?.count ?? 0)).toBeGreaterThanOrEqual(4);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
