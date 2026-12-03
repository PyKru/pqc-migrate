import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_DISCOVERY_LEAF_EXTRACT_SAFE_FS,
  CRI_TRANSFORM_DISCOVERY_LEAF_SAFE_FS_SLICE,
  DiscoveryFsError,
  readFileNoFollow,
  readFileNoFollowSync,
  lstatNoThrow,
} from "../../../capabilities/discovery";
import {
  DiscoveryFsError as fromDiscovery,
  readFileNoFollow as readFromDiscovery,
  readFileNoFollowSync as readSyncFromDiscovery,
  lstatNoThrow as lstatFromDiscovery,
} from "../../../discovery/safe-fs";
import {
  DiscoveryFsError as fromLeaf,
  readFileNoFollow as readFromLeaf,
  readFileNoFollowSync as readSyncFromLeaf,
} from "../../../capabilities/discovery/safe-fs";
import {
  CRI_TRANSFORM_DISCOVERY_LEAF_SAFE_FS_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_DISCOVERY_LEAF_SAFE_FS_SLICE, () => {
  it("records a reversible discovery safe-fs leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_DISCOVERY_LEAF_SAFE_FS_SLICE).toBe(fromScanner);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_SAFE_FS.moduleId).toBe("safe-fs");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_SAFE_FS.fromPath).toBe(
      "discovery/safe-fs.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_SAFE_FS.toPath).toBe(
      "capabilities/discovery/safe-fs.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_SAFE_FS.status).toBe("LEAF_EXTRACT");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_SAFE_FS.movesPerformed).toBe(true);
    expect(
      CRI_DISCOVERY_LEAF_EXTRACT_SAFE_FS.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_SAFE_FS.massMove).toBe(false);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_SAFE_FS.reversible).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_SAFE_FS.mergesDualInventory).toBe(false);
  });

  it("hosts SoT under capabilities/discovery and keeps discovery path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/discovery/safe-fs.ts",
    );
    const oldPath = path.join(process.cwd(), "discovery/safe-fs.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function readFileNoFollow/);
    expect(leafSrc).toMatch(/export class DiscoveryFsError/);
    expect(oldSrc).not.toMatch(/export function readFileNoFollow/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/discovery\/safe-fs["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity across old path / leaf / façade", () => {
    expect(DiscoveryFsError).toBe(fromDiscovery);
    expect(DiscoveryFsError).toBe(fromLeaf);
    expect(readFileNoFollow).toBe(readFromDiscovery);
    expect(readFileNoFollow).toBe(readFromLeaf);
    expect(readFileNoFollowSync).toBe(readSyncFromDiscovery);
    expect(readFileNoFollowSync).toBe(readSyncFromLeaf);
    expect(lstatNoThrow).toBe(lstatFromDiscovery);

    const tmp = path.join(process.cwd(), "package.json");
    const text = readFileNoFollowSync(tmp, { encoding: "utf8" });
    expect(typeof text).toBe("string");
    expect(String(text)).toContain('"name"');
  });

  it("records discovery→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B32 tip was 451; later discovery leaf extracts may add more edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(451);
    const discCap = result.edgeCounts.find(
      (e) => e.from === "discovery" && e.to === "capabilities",
    );
    expect(discCap?.count).toBeGreaterThanOrEqual(1);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
