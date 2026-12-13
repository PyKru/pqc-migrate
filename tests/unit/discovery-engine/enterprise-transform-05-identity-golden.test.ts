/**
 * CRI-ENTERPRISE-TRANSFORM-05 — identity/provenance golden densify.
 * ADR 0002 non-merge retained; provenance invent-clean; no invented ref hashes.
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
import { claimsFleetCutoverOrExit5MetInvent } from "../../../core/security-assessment/maturity-exit-claims";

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

describe("CRI-ENTERPRISE-TRANSFORM-05 identity/provenance golden", () => {
  it("locks refuse-merge + dual-inventory non-merge + invent-clean provenance", async () => {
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

    const sample = inventory.assets[0]!.assetId;
    const modelA = createModelAAssetRef(sample);
    const modelB = createModelBAssetRef(sample);
    expect(inventoryAssetIdsEqual(modelA, modelB)).toBe(false);
    expect(() => refuseCrossModelMerge(modelA, modelB)).toThrow(/ADR 0002/);

    const projection = projectDiscoveryInventoryForPlanning(inventory.assets, {
      rootPath: LAB,
      scannedAt: "2026-12-13T00:00:00.000Z",
    });
    assertPlanningProjectionHonesty(projection);
    expect(projection.mergesDualInventory).toBe(false);

    const cbom = discoveryInventoryToCbom(inventory);
    for (const c of cbom.components ?? []) {
      for (const p of c.properties ?? []) {
        expect(claimsFleetCutoverOrExit5MetInvent(`${p.name}=${p.value}`)).toBe(
          false,
        );
      }
      // WP-DISCOVERY-HONEST: never invent group/supplier/hashes; purl/licenses
      // only when manifest-evidenced (WP-DISCOVERY-08).
      expect(c.group).toBeUndefined();
      expect(c.supplier).toBeUndefined();
      expect(c.cpe).toBeUndefined();
      expect(c.swid).toBeUndefined();
      if (c.purl) {
        expect(c.purl.startsWith("pkg:npm/")).toBe(true);
      }
      // Lab package.json has no root license on crypto deps → no invent.
      expect(c.licenses).toBeUndefined();
      for (const ref of c.externalReferences ?? []) {
        expect(ref.hashes).toBeUndefined();
        expect(ref.properties).toBeUndefined();
      }
    }
  });
});
