import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_DISCOVERY_LEAF_EXTRACT_ORCHESTRATOR,
  CRI_TRANSFORM_DISCOVERY_LEAF_ORCHESTRATOR_SLICE,
  listCollectors,
  runDiscovery,
} from "../../../capabilities/discovery";
import {
  listCollectors as fromDiscovery,
  runDiscovery as runFromDiscovery,
} from "../../../discovery/orchestrator";
import {
  listCollectors as fromLeaf,
  runDiscovery as runFromLeaf,
} from "../../../capabilities/discovery/orchestrator";
import {
  CRI_TRANSFORM_DISCOVERY_LEAF_ORCHESTRATOR_SLICE as fromScanner,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_DISCOVERY_LEAF_ORCHESTRATOR_SLICE, () => {
  it("records a reversible discovery orchestrator leaf extract with compat re-export metadata", () => {
    expect(CRI_TRANSFORM_DISCOVERY_LEAF_ORCHESTRATOR_SLICE).toBe(fromScanner);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_ORCHESTRATOR.moduleId).toBe(
      "orchestrator",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_ORCHESTRATOR.fromPath).toBe(
      "discovery/orchestrator.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_ORCHESTRATOR.toPath).toBe(
      "capabilities/discovery/orchestrator.ts",
    );
    expect(CRI_DISCOVERY_LEAF_EXTRACT_ORCHESTRATOR.status).toBe("LEAF_EXTRACT");
    expect(CRI_DISCOVERY_LEAF_EXTRACT_ORCHESTRATOR.movesPerformed).toBe(true);
    expect(
      CRI_DISCOVERY_LEAF_EXTRACT_ORCHESTRATOR.compatibilityReExportAtOldPath,
    ).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_ORCHESTRATOR.massMove).toBe(false);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_ORCHESTRATOR.reversible).toBe(true);
    expect(CRI_DISCOVERY_LEAF_EXTRACT_ORCHESTRATOR.mergesDualInventory).toBe(
      false,
    );
  });

  it("hosts SoT under capabilities/discovery and keeps discovery path as thin re-export", () => {
    const leaf = path.join(
      process.cwd(),
      "capabilities/discovery/orchestrator.ts",
    );
    const oldPath = path.join(process.cwd(), "discovery/orchestrator.ts");
    expect(fs.existsSync(leaf)).toBe(true);
    expect(fs.existsSync(oldPath)).toBe(true);
    const leafSrc = fs.readFileSync(leaf, "utf8");
    const oldSrc = fs.readFileSync(oldPath, "utf8");
    expect(leafSrc).toMatch(/export async function runDiscovery/);
    expect(leafSrc).toMatch(/export function listCollectors/);
    expect(leafSrc).toMatch(/Local-first discovery|no silent upload/i);
    expect(oldSrc).not.toMatch(/export async function runDiscovery/);
    expect(oldSrc).toMatch(
      /from ["']\.\.\/capabilities\/discovery\/orchestrator["']/,
    );
    expect(oldSrc).toMatch(/Compatibility re-export/);
  });

  it("preserves before/after behavior: same identity and local-first honesty", async () => {
    expect(listCollectors).toBe(fromDiscovery);
    expect(listCollectors).toBe(fromLeaf);
    expect(runDiscovery).toBe(runFromDiscovery);
    expect(runDiscovery).toBe(runFromLeaf);

    const ids = listCollectors().map((c) => c.id).sort();
    expect(ids).toEqual(
      [
        "apache-tls",
        "certificates",
        "dependencies",
        "jwks",
        "kubernetes-tls",
        "passive-network",
        "pkcs12",
        "source-code",
        "ssh",
        "tls-config",
        "tls-endpoint",
      ].sort(),
    );

    const result = await runDiscovery({
      filesystemRoots: [],
      includeCollectors: [],
    });
    expect(result.kind).toBe("pqc-migrate-discovery-inventory");
    expect(result.limitations.some((l) => /no silent upload/i.test(l))).toBe(
      true,
    );
    expect(
      result.limitations.some((l) => /authorizeTls/i.test(l)),
    ).toBe(true);
    expect(result.assets).toEqual([]);
  });

  it("records discovery→capabilities compat edges without unexpected violations", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B40 tip was 477; later inward retargets (e.g. B41 types) may lower the tip count.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(471);
    const discCap = result.edgeCounts.find(
      (e) => e.from === "discovery" && e.to === "capabilities",
    );
    expect(discCap?.count).toBeGreaterThanOrEqual(9);
    expect(result.unexpectedViolations).toEqual([]);
    expect(result.unexpectedCycles).toEqual([]);
  });
});
