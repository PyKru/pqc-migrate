import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_DISCOVERY_LEAF_EXTRACT_PRIORITIZE,
  CRI_TRANSFORM_DISCOVERY_LEAF_PRIORITIZE_SLICE,
  explainMigrationPriority,
} from "../../../capabilities/discovery";
import { explainMigrationPriority as fromDiscovery } from "../../../discovery/prioritize";
import { explainMigrationPriority as fromLeaf } from "../../../capabilities/discovery/prioritize";
import {
  CRI_TRANSFORM_DISCOVERY_LEAF_PRIORITIZE_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";
import type { CryptographicAsset } from "../../../discovery/types";

function sampleAsset(
  overrides: Partial<CryptographicAsset> = {},
): CryptographicAsset {
  return {
    assetId: "asset-1",
    assetType: "certificate",
    algorithm: "RSA",
    roles: ["key-encapsulation"],
    discoverySources: ["certificates"],
    firstObservedAt: "t0",
    lastObservedAt: "t1",
    observationIds: ["o1"],
    observationKind: "DIRECTLY_OBSERVED",
    quantumClassification: "QUANTUM_VULNERABLE",
    migrationPriority: 85,
    classificationReasons: ["sample"],
    relatedAssetIds: [],
    evidence: [
      {
        collectorId: "certificates",
        collectorVersion: "0.1.0",
        runId: "r",
        observedAt: "t1",
        scopeId: "s",
        method: "x509-parse",
        observationKind: "DIRECTLY_OBSERVED",
        confidence: 0.95,
        confidenceBand: "direct-x509-parse",
        sourceReference: "test.pem",
      },
    ],
    ...overrides,
  };
}

describe(CRI_TRANSFORM_DISCOVERY_LEAF_PRIORITIZE_SLICE, () => {
  it("records a reversible discovery prioritize leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_DISCOVERY_LEAF_PRIORITIZE_SLICE).toBe(fromScanner);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_PRIORITIZE.moduleId).toBe("prioritize");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_PRIORITIZE.fromPath).toBe(
      "discovery/prioritize.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_PRIORITIZE.toPath).toBe(
      "capabilities/discovery/prioritize.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_PRIORITIZE.status).toBe("LEAF_EXTRACT");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_PRIORITIZE.movesPerformed).toBe(true);
    expect(
      CRI_DISCOVERY_LEAF_EXTRACT_PRIORITIZE.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_PRIORITIZE.massMove).toBe(false);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_PRIORITIZE.reversible).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_PRIORITIZE.mergesDualInventory).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/discovery and keeps discovery path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/discovery/prioritize.ts",
    );
    const oldPath = path.join(process.cwd(), "discovery/prioritize.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function explainMigrationPriority/);
    expect(leafSrc).toMatch(/not a production cutover grant|Recommendations only/i);
    expect(oldSrc).not.toMatch(/export function explainMigrationPriority/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/discovery\/prioritize["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and recommendation honesty", () => {
    expect(explainMigrationPriority).toBe(fromDiscovery);
    expect(explainMigrationPriority).toBe(fromLeaf);

    const rec = explainMigrationPriority(sampleAsset());
    expect(rec.action).toBe("plan-migration");
    expect(rec.priority).toBe(85);
    expect(rec.whyPriority.join(" ")).toMatch(/not calibrated probability/);

    const weak = explainMigrationPriority(
      sampleAsset({
        detectionCategory: "COMMENT_MATCH",
        migrationPriority: 10,
        evidence: [
          {
            collectorId: "source-code",
            collectorVersion: "0.1.0",
            runId: "r",
            observedAt: "t1",
            scopeId: "s",
            method: "comment",
            observationKind: "INFERRED",
            confidence: 0.1,
            confidenceBand: "source-comment",
            sourceReference: "x.ts",
          },
        ],
      }),
    );
    expect(weak.action).toBe("insufficient-evidence");
  });

  it("records discovery→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B34 tip was 455; later discovery leaf extracts may add more edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(455);
    const discCap = result.edgeCounts.find(
      (e) => e.from === "discovery" && e.to === "capabilities",
    );
    expect(discCap?.count).toBeGreaterThanOrEqual(3);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
