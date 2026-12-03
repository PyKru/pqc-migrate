import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_DISCOVERY_LEAF_EXTRACT_TYPES,
  CRI_TRANSFORM_DISCOVERY_LEAF_TYPES_SLICE,
  DISCOVERY_PACKAGE_VERSION,
  DISCOVERY_SCHEMA_VERSION,
} from "../../../capabilities/discovery";
import type { CryptographicAsset, DiscoveryRunResult } from "../../../capabilities/discovery";
import {
  DISCOVERY_PACKAGE_VERSION as fromDiscovery,
  DISCOVERY_SCHEMA_VERSION as schemaFromDiscovery,
} from "../../../discovery/types";
import type {
  CryptographicAsset as AssetFromDiscovery,
  DiscoveryRunResult as ResultFromDiscovery,
} from "../../../discovery/types";
import {
  DISCOVERY_PACKAGE_VERSION as fromLeaf,
  DISCOVERY_SCHEMA_VERSION as schemaFromLeaf,
} from "../../../capabilities/discovery/types";
import {
  CRI_TRANSFORM_DISCOVERY_LEAF_TYPES_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_DISCOVERY_LEAF_TYPES_SLICE, () => {
  it("records a reversible discovery types leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_DISCOVERY_LEAF_TYPES_SLICE).toBe(fromScanner);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_TYPES.moduleId).toBe("types");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_TYPES.fromPath).toBe("discovery/types.ts");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_TYPES.toPath).toBe(
      "capabilities/discovery/types.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_TYPES.status).toBe("LEAF_EXTRACT");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_TYPES.movesPerformed).toBe(true);
    expect(
      CRI_DISCOVERY_LEAF_EXTRACT_TYPES.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_TYPES.massMove).toBe(false);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_TYPES.reversible).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_TYPES.mergesDualInventory).toBe(false);
  });

  it("hosts SoT under capabilities/discovery and keeps discovery path as thin re-export", () => {
    const leaf = path.join(process.cwd(), "capabilities/discovery/types.ts");
    const oldPath = path.join(process.cwd(), "discovery/types.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export interface CryptographicAsset/);
    expect(leafSrc).toMatch(/export interface DiscoveryRunResult/);
    expect(leafSrc).toMatch(/Model B|ADR 0002/i);
    expect(oldSrc).not.toMatch(/export interface CryptographicAsset/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/discovery\/types["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
    expect(oldSrc).toMatch(/no Model A merge/i);
  });

  it("preserves before/after behavior: same schema constants and type surface", () => {
    expect(DISCOVERY_SCHEMA_VERSION).toBe(schemaFromDiscovery);
    expect(DISCOVERY_SCHEMA_VERSION).toBe(schemaFromLeaf);
    expect(DISCOVERY_PACKAGE_VERSION).toBe(fromDiscovery);
    expect(DISCOVERY_PACKAGE_VERSION).toBe(fromLeaf);
    expect(DISCOVERY_SCHEMA_VERSION).toBe("1.0.0");
    expect(DISCOVERY_PACKAGE_VERSION).toBe("0.1.0");

    // Type-only identity check via assignability at compile time; runtime shape probe:
    const asset = {
      assetId: "a1",
      assetType: "certificate",
      roles: [],
      discoverySources: [],
      firstObservedAt: "t0",
      lastObservedAt: "t0",
      evidence: [],
      observationIds: [],
      observationKind: "DIRECTLY_OBSERVED",
      quantumClassification: "UNKNOWN",
      migrationPriority: 0,
      classificationReasons: [],
      relatedAssetIds: [],
    } satisfies CryptographicAsset;
    const viaDiscovery: AssetFromDiscovery = asset;
    expect(viaDiscovery.assetId).toBe("a1");

    const result = {
      kind: "pqc-migrate-discovery-inventory",
      schemaVersion: DISCOVERY_SCHEMA_VERSION,
      packageVersion: DISCOVERY_PACKAGE_VERSION,
      runId: "r1",
      startedAt: "t0",
      finishedAt: "t1",
      scope: {
        scopeId: "s1",
        filesystemRoots: [],
        passiveTelemetryRoots: [],
        tlsEndpoints: [],
        maxFileBytes: 1,
        maxFiles: 1,
        maxDepth: 1,
        concurrency: 1,
        timeoutMs: 1,
        followSymlinks: false,
        includeCollectors: [],
        maxPassiveRecords: 1,
      },
      assets: [],
      failures: [],
      summary: {
        totalAssets: 0,
        byType: {},
        quantumVulnerable: 0,
        quantumResistant: 0,
        inferredOnly: 0,
        collectorFailures: 0,
      },
      limitations: [],
    } satisfies DiscoveryRunResult;
    const viaOld: ResultFromDiscovery = result;
    expect(viaOld.kind).toBe("pqc-migrate-discovery-inventory");
  });

  it("records discovery→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B41 tip was 471; later discovery leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(471);
    const discCap = result.edgeCounts.find(
      (e) => e.from === "discovery" && e.to === "capabilities",
    );
    expect(discCap?.count).toBeGreaterThanOrEqual(14);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
