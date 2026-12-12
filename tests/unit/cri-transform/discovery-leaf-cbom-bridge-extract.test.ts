import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_DISCOVERY_LEAF_EXTRACT_CBOM_BRIDGE,
  CRI_TRANSFORM_DISCOVERY_LEAF_CBOM_BRIDGE_SLICE,
  DISCOVERY_PACKAGE_VERSION,
  DISCOVERY_SCHEMA_VERSION,
  discoveryInventoryToCbom,
} from "../../../capabilities/discovery";
import { discoveryInventoryToCbom as fromDiscovery } from "../../../discovery/cbom-bridge";
import { discoveryInventoryToCbom as fromLeaf } from "../../../capabilities/discovery/cbom-bridge";
import type { DiscoveryRunResult } from "../../../capabilities/discovery/types";
import {
  CRI_TRANSFORM_DISCOVERY_LEAF_CBOM_BRIDGE_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

function emptyInventory(): DiscoveryRunResult {
  return {
    kind: "pqc-migrate-discovery-inventory",
    schemaVersion: DISCOVERY_SCHEMA_VERSION,
    packageVersion: DISCOVERY_PACKAGE_VERSION,
    runId: "run-b42",
    startedAt: "2026-01-01T00:00:00.000Z",
    finishedAt: "2026-01-01T00:00:01.000Z",
    scope: {
      scopeId: "scope-b42",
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
    limitations: ["Local-first discovery; no silent upload"],
  };
}

describe(CRI_TRANSFORM_DISCOVERY_LEAF_CBOM_BRIDGE_SLICE, () => {
  it("records a reversible discovery cbom-bridge leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_DISCOVERY_LEAF_CBOM_BRIDGE_SLICE).toBe(fromScanner);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CBOM_BRIDGE.moduleId).toBe("cbom-bridge");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CBOM_BRIDGE.fromPath).toBe(
      "discovery/cbom-bridge.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CBOM_BRIDGE.toPath).toBe(
      "capabilities/discovery/cbom-bridge.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CBOM_BRIDGE.status).toBe("LEAF_EXTRACT");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CBOM_BRIDGE.movesPerformed).toBe(true);
    expect(
      CRI_DISCOVERY_LEAF_EXTRACT_CBOM_BRIDGE.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CBOM_BRIDGE.massMove).toBe(false);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CBOM_BRIDGE.reversible).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_CBOM_BRIDGE.mergesDualInventory).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/discovery and keeps discovery path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/discovery/cbom-bridge.ts",
    );
    const oldPath = path.join(process.cwd(), "discovery/cbom-bridge.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function discoveryInventoryToCbom/);
    expect(leafSrc).toMatch(/ADV-DISC-001/);
    expect(leafSrc).toMatch(/from ["']\.\.\/\.\.\/core\/interop\/cbom\//);
    expect(oldSrc).not.toMatch(/export function discoveryInventoryToCbom/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/discovery\/cbom-bridge["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and empty-inventory CBOM shape", () => {
    expect(discoveryInventoryToCbom).toBe(fromDiscovery);
    expect(discoveryInventoryToCbom).toBe(fromLeaf);

    const cbom = discoveryInventoryToCbom(emptyInventory());
    expect(cbom.bomFormat).toBe("CycloneDX");
    expect(["1.6", "1.7"]).toContain(cbom.specVersion);
    expect(cbom.components).toEqual([]);
    expect(cbom.metadata?.properties?.some((p) => p.name === "pqcmigrate:runId")).toBe(
      true,
    );
  });

  it("records discovery→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B42 tip was 472; later leaf extracts may change the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(472);
    const discCap = result.edgeCounts.find(
      (e) => e.from === "discovery" && e.to === "capabilities",
    );
    expect(discCap?.count).toBeGreaterThanOrEqual(16);
    const capCore = result.edgeCounts.find(
      (e) => e.from === "capabilities" && e.to === "core",
    );
    expect((capCore?.count ?? 0)).toBeGreaterThanOrEqual(1);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
