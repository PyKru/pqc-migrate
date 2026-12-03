import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  BREAK_GLASS_CHECKLIST,
  CRI_PQM_LEAF_EXTRACT_HISTORICAL_PLAYBOOK,
  CRI_TRANSFORM_PQM_LEAF_HISTORICAL_PLAYBOOK_SLICE,
  HISTORICAL_HONESTY,
  buildHistoricalRsaPlaybook,
  classifyDiscoveryRsaFindings,
  planningImpliesExecution,
  pqmFacadeAuthorizesProductionMigration,
} from "../../../capabilities/pqc_migration";
import {
  BREAK_GLASS_CHECKLIST as checklistFromMigration,
  HISTORICAL_HONESTY as honestyFromMigration,
  buildHistoricalRsaPlaybook as buildFromMigration,
  classifyDiscoveryRsaFindings as classifyFromMigration,
} from "../../../migration/planning/historical-playbook";
import {
  BREAK_GLASS_CHECKLIST as checklistFromLeaf,
  HISTORICAL_HONESTY as honestyFromLeaf,
  buildHistoricalRsaPlaybook as buildFromLeaf,
  classifyDiscoveryRsaFindings as classifyFromLeaf,
} from "../../../capabilities/pqc_migration/historical-playbook";
import type { DiscoveryReport } from "../../../migration/discovery";
import {
  CRI_TRANSFORM_PQM_LEAF_HISTORICAL_PLAYBOOK_SLICE as fromScanner,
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

describe(CRI_TRANSFORM_PQM_LEAF_HISTORICAL_PLAYBOOK_SLICE, () => {
  it("records a reversible PQM historical-playbook leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_PQM_LEAF_HISTORICAL_PLAYBOOK_SLICE).toBe(fromScanner);
    expect(CRI_PQM_LEAF_EXTRACT_HISTORICAL_PLAYBOOK.moduleId).toBe(
      "historical-playbook",
    );
    expect(CRI_PQM_LEAF_EXTRACT_HISTORICAL_PLAYBOOK.fromPath).toBe(
      "migration/planning/historical-playbook.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_HISTORICAL_PLAYBOOK.toPath).toBe(
      "capabilities/pqc_migration/historical-playbook.ts",
    );
    expect(CRI_PQM_LEAF_EXTRACT_HISTORICAL_PLAYBOOK.status).toBe(
      "LEAF_EXTRACT",
    );
    expect(CRI_PQM_LEAF_EXTRACT_HISTORICAL_PLAYBOOK.movesPerformed).toBe(true);
    expect(
      CRI_PQM_LEAF_EXTRACT_HISTORICAL_PLAYBOOK.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_HISTORICAL_PLAYBOOK.massMove).toBe(false);
    expect(CRI_PQM_LEAF_EXTRACT_HISTORICAL_PLAYBOOK.reversible).toBe(true);
    expect(CRI_PQM_LEAF_EXTRACT_HISTORICAL_PLAYBOOK.mergesDualInventory).toBe(
      false,
    );
    expect(CRI_PQM_LEAF_EXTRACT_HISTORICAL_PLAYBOOK.planningImpliesCutover).toBe(
      false,
    );
    expect(CRI_PQM_LEAF_EXTRACT_HISTORICAL_PLAYBOOK.unLeaksPastHarvests).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/pqc_migration and keeps migration path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/pqc_migration/historical-playbook.ts",
    );
    const oldPath = path.join(
      process.cwd(),
      "migration/planning/historical-playbook.ts",
    );
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function buildHistoricalRsaPlaybook/);
    expect(leafSrc).toMatch(/does not un-leak past harvests/i);
    expect(leafSrc).toMatch(/from ["']\.\.\/\.\.\/migration\/execution\/direct-rsa["']/);
    expect(oldSrc).not.toMatch(/export function buildHistoricalRsaPlaybook/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/\.\.\/capabilities\/pqc_migration\/historical-playbook["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and historical honesty", () => {
    expect(BREAK_GLASS_CHECKLIST).toBe(checklistFromMigration);
    expect(BREAK_GLASS_CHECKLIST).toBe(checklistFromLeaf);
    expect(HISTORICAL_HONESTY).toBe(honestyFromMigration);
    expect(HISTORICAL_HONESTY).toBe(honestyFromLeaf);
    expect(buildHistoricalRsaPlaybook).toBe(buildFromMigration);
    expect(buildHistoricalRsaPlaybook).toBe(buildFromLeaf);
    expect(classifyDiscoveryRsaFindings).toBe(classifyFromMigration);
    expect(classifyDiscoveryRsaFindings).toBe(classifyFromLeaf);

    expect(HISTORICAL_HONESTY).toMatch(/does not un-leak past harvests/i);
    expect(HISTORICAL_HONESTY).toMatch(/not a claim that RSA-2048 is classically broken/i);
    expect(BREAK_GLASS_CHECKLIST.length).toBeGreaterThan(0);

    const playbook = buildHistoricalRsaPlaybook(emptyDiscovery());
    expect(playbook.title).toBe("Break glass while keys still work");
    expect(playbook.honesty).toBe(HISTORICAL_HONESTY);
    expect(playbook.classifiedFindings).toEqual([]);
    expect(playbook.checklist.length).toBe(BREAK_GLASS_CHECKLIST.length);
    expect(planningImpliesExecution()).toBe(false);
    expect(pqmFacadeAuthorizesProductionMigration()).toBe(false);

    // Façade must not surface execution mutate APIs.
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
    // B45 tip: +4 vs B44 (migration→capabilities historical-playbook compat + execution import).
    expect(result.crossPackageEdgeCount).toBe(481);
    const migCap = result.edgeCounts.find(
      (e) => e.from === "migration" && e.to === "capabilities",
    );
    expect((migCap?.count ?? 0)).toBeGreaterThanOrEqual(3);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
