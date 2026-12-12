/**
 * CRI-ENTERPRISE-TRANSFORM-03 — multi-collector discovery-lab identity golden.
 *
 * Expanded collectors (source-code / dependencies / passive-network) must
 * keep stable assetIds, ADR 0002 refuse-merge, and Model A≠B honesty.
 */
import { describe, expect, it } from "vitest";
import path from "node:path";
import {
  runDiscovery,
  discoveryInventoryToCbom,
  createModelAAssetRef,
  createModelBAssetRef,
  inventoryAssetIdsEqual,
  refuseCrossModelMerge,
  projectDiscoveryInventoryForPlanning,
  assertPlanningProjectionHonesty,
} from "../../../discovery";

const LAB = path.resolve("examples/discovery-lab");
const GOLDEN_COLLECTORS = [
  "certificates",
  "apache-tls",
  "jwks",
  "ssh",
  "kubernetes-tls",
  "tls-config",
  "pkcs12",
  "source-code",
  "dependencies",
  "passive-network",
] as const;

describe("CRI-ENTERPRISE-TRANSFORM-03 identity golden (expanded collectors)", () => {
  it("locks correlated ids + refuse-merge on expanded lab estate", async () => {
    const inventory = await runDiscovery({
      filesystemRoots: [LAB],
      passiveTelemetryRoots: [path.join(LAB, "passive-telemetry")],
      includeCollectors: [...GOLDEN_COLLECTORS],
    });

    const sources = new Set(
      inventory.assets.flatMap((a) => a.discoverySources),
    );
    for (const id of GOLDEN_COLLECTORS) {
      const hit =
        sources.has(id) ||
        (id === "passive-network" &&
          [...sources].some((s) => s.startsWith("passive-network:")));
      expect(hit).toBe(true);
    }

    const ids = inventory.assets.map((a) => a.assetId);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.every((id) => id.length >= 16)).toBe(true);

    const again = await runDiscovery({
      filesystemRoots: [LAB],
      passiveTelemetryRoots: [path.join(LAB, "passive-telemetry")],
      includeCollectors: [...GOLDEN_COLLECTORS],
    });
    expect(again.assets.map((a) => a.assetId).sort()).toEqual(
      [...ids].sort(),
    );

    const sample = inventory.assets[0]!.assetId;
    const modelA = createModelAAssetRef(sample);
    const modelB = createModelBAssetRef(sample);
    // ADR 0002: identical opaque ids across models are still unequal refs.
    expect(inventoryAssetIdsEqual(modelA, modelB)).toBe(false);
    expect(() => refuseCrossModelMerge(modelA, modelB)).toThrow(/ADR 0002/);

    const cbom = discoveryInventoryToCbom(inventory);
    const bomRefs = (cbom.components ?? []).map((c) => c["bom-ref"]);
    expect(bomRefs.some((r) => r.includes(sample))).toBe(true);

    const projection = projectDiscoveryInventoryForPlanning(inventory.assets, {
      rootPath: LAB,
      scannedAt: "2026-12-12T00:00:00.000Z",
    });
    assertPlanningProjectionHonesty(projection);
    expect(projection.mergesDualInventory).toBe(false);
  });
});
