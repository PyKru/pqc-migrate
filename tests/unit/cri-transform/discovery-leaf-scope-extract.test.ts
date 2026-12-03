import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_DISCOVERY_LEAF_EXTRACT_SCOPE,
  CRI_TRANSFORM_DISCOVERY_LEAF_SCOPE_SLICE,
  DiscoveryScopeError,
  resolveFilesystemRoots,
  buildDiscoveryScope,
  assertPathInScope,
} from "../../../capabilities/discovery";
import {
  DiscoveryScopeError as fromDiscovery,
  resolveFilesystemRoots as resolveFromDiscovery,
  buildDiscoveryScope as buildFromDiscovery,
  assertPathInScope as assertFromDiscovery,
} from "../../../discovery/scope";
import {
  DiscoveryScopeError as fromLeaf,
  resolveFilesystemRoots as resolveFromLeaf,
  buildDiscoveryScope as buildFromLeaf,
  assertPathInScope as assertFromLeaf,
} from "../../../capabilities/discovery/scope";
import {
  CRI_TRANSFORM_DISCOVERY_LEAF_SCOPE_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_DISCOVERY_LEAF_SCOPE_SLICE, () => {
  it("records a reversible discovery scope leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_DISCOVERY_LEAF_SCOPE_SLICE).toBe(fromScanner);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_SCOPE.moduleId).toBe("scope");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_SCOPE.fromPath).toBe("discovery/scope.ts");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_SCOPE.toPath).toBe(
      "capabilities/discovery/scope.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_SCOPE.status).toBe("LEAF_EXTRACT");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_SCOPE.movesPerformed).toBe(true);
    expect(
      CRI_DISCOVERY_LEAF_EXTRACT_SCOPE.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_SCOPE.massMove).toBe(false);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_SCOPE.reversible).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_SCOPE.mergesDualInventory).toBe(false);
  });

  it("hosts SoT under capabilities/discovery and keeps discovery path as thin re-export", () => {
    const leaf = path.join(process.cwd(), "capabilities/discovery/scope.ts");
    const oldPath = path.join(process.cwd(), "discovery/scope.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export function buildDiscoveryScope/);
    expect(leafSrc).toMatch(/export class DiscoveryScopeError/);
    expect(oldSrc).not.toMatch(/export function buildDiscoveryScope/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/discovery\/scope["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and scope honesty", () => {
    expect(DiscoveryScopeError).toBe(fromDiscovery);
    expect(DiscoveryScopeError).toBe(fromLeaf);
    expect(resolveFilesystemRoots).toBe(resolveFromDiscovery);
    expect(resolveFilesystemRoots).toBe(resolveFromLeaf);
    expect(buildDiscoveryScope).toBe(buildFromDiscovery);
    expect(buildDiscoveryScope).toBe(buildFromLeaf);
    expect(assertPathInScope).toBe(assertFromDiscovery);
    expect(assertPathInScope).toBe(assertFromLeaf);

    const root = process.cwd();
    const roots = resolveFilesystemRoots([root]);
    expect(roots).toEqual([path.resolve(root)]);

    expect(() =>
      buildDiscoveryScope({
        tlsEndpoints: [{ host: "example.com" }],
        authorizeTls: false,
      }),
    ).toThrow(DiscoveryScopeError);

    const scope = buildDiscoveryScope({ filesystemRoots: [root] });
    expect(scope.followSymlinks).toBe(false);
    expect(assertPathInScope(scope, path.join(root, "package.json"))).toBe(
      path.resolve(root, "package.json"),
    );
  });

  it("records discovery→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B36 tip was 459; later discovery leaf extracts may add more edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(459);
    const discCap = result.edgeCounts.find(
      (e) => e.from === "discovery" && e.to === "capabilities",
    );
    expect(discCap?.count).toBeGreaterThanOrEqual(5);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
