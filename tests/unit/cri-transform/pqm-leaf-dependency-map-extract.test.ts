import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP,
  CRI_TRANSFORM_PQM_LEAF_DEPENDENCY_MAP_SLICE,
  assessDiscovery,
  buildDependencyMap,
  buildSequencingReport,
  planningImpliesExecution,
  pqmFacadeAuthorizesProductionMigration,
} from "../../../capabilities/pqc_migration";
import {
  buildDependencyMap as mapFromMigration,
  buildSequencingReport as seqFromMigration,
} from "../../../migration/planning/dependency-map";
import {
  buildDependencyMap as mapFromLeaf,
  buildSequencingReport as seqFromLeaf,
} from "../../../capabilities/pqc_migration/dependency-map";
import type { DiscoveryReport } from "../../../migration/discovery";
import {
  CRI_TRANSFORM_PQM_LEAF_DEPENDENCY_MAP_SLICE as fromScanner,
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

describe(CRI_TRANSFORM_PQM_LEAF_DEPENDENCY_MAP_SLICE, () => {
  it("records a reversible PQM dependency-map leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_PQM_LEAF_DEPENDENCY_MAP_SLICE).toBe(fromScanner);
    expect(CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP.moduleId).toBe("dependency-map");
    expect(CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP.fromPath).toBe(
      "migration/planning/dependency-map.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP.toPath).toBe(
      "capabilities/pqc_migration/dependency-map.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP.status).toBe("LEAF_EXTRACT");
    expect(CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP.movesPerformed).toBe(true);
    expect(
      CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP.massMove).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP.reversible).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP.mergesDualInventory).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP.planningImpliesCutover).toBe(
      false,
    );
    expect(CRI_PQM_LEAF_EXTRACT_DEPENDENCY_MAP.autoReplaceCerts).toBe(false);
  });

  it("hosts SoT under capabilities/pqc_migration and keeps migration path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/pqc_migration/dependency-map.ts",
    );
    const oldPath = path.join(
      process.cwd(),
      "migration/planning/dependency-map.ts",
    );
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function buildDependencyMap/);
    expect(leafSrc).toMatch(/export function buildSequencingReport/);
    expect(leafSrc).toMatch(/never auto-replace production certificates/i);
    expect(leafSrc).toMatch(/from ["']\.\/planning["']/);
    expect(leafSrc).toMatch(/from ["']\.\.\/\.\.\/infrastructure\//);
    expect(oldSrc).not.toMatch(/export function buildDependencyMap/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/pqc_migration\/dependency-map["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and sequencing honesty", () => {
    expect(buildDependencyMap).toBe(mapFromMigration);
    expect(buildDependencyMap).toBe(mapFromLeaf);
    expect(buildSequencingReport).toBe(seqFromMigration);
    expect(buildSequencingReport).toBe(seqFromLeaf);

    const discovery = emptyDiscovery();
    const assessment = assessDiscovery(discovery);
    const map = buildDependencyMap({ discovery, assessment });
    expect(map.nodes).toEqual([]);
    expect(map.edges).toEqual([]);

    const report = buildSequencingReport({
      discovery,
      assessment,
      includeCustody: false,
    });
    expect(report.hybridRole).toBe("transition-only");
    expect(report.waves.every((w) => w.autoReplaceCerts === false)).toBe(true);
    expect(
      report.executiveSummary.some((s) =>
        /never auto-replace production certificates/i.test(s),
      ),
    ).toBe(true);
    expect(
      report.executiveSummary.some((s) =>
        /does not un-leak past harvests/i.test(s),
      ),
    ).toBe(true);
    expect(planningImpliesExecution()).toBe(false);
    expect(pqmFacadeAuthorizesProductionMigration()).toBe(false);
  });

  it("records migration→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B47 tip was 487; later PQM leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(487);
    const migCap = result.edgeCounts.find(
      (e) => e.from === "migration" && e.to === "capabilities",
    );
    expect((migCap?.count ?? 0)).toBeGreaterThanOrEqual(5);
    const capInfra = result.edgeCounts.find(
      (e) => e.from === "capabilities" && e.to === "infrastructure",
    );
    expect((capInfra?.count ?? 0)).toBeGreaterThanOrEqual(1);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
