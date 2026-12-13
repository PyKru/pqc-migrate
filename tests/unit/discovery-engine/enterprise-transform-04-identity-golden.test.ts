/**
 * CRI-ENTERPRISE-TRANSFORM-04 — identity/provenance golden densify.
 *
 * Retains TRANSFORM-03 expanded-collector refuse-merge locks and adds
 * provenance invent-clean banners (ADR 0002 non-merge; SoftHSM≠hardware;
 * no Exit 5/6 Met invent on CBOM property provenance).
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

describe("CRI-ENTERPRISE-TRANSFORM-04 identity/provenance golden", () => {
  it("locks correlated ids + refuse-merge + provenance invent-clean", async () => {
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

    const sample = inventory.assets[0]!.assetId;
    const modelA = createModelAAssetRef(sample);
    const modelB = createModelBAssetRef(sample);
    expect(inventoryAssetIdsEqual(modelA, modelB)).toBe(false);
    expect(() => refuseCrossModelMerge(modelA, modelB)).toThrow(/ADR 0002/);

    const cbom = discoveryInventoryToCbom(inventory);
    const bomRefs = (cbom.components ?? []).map((c) => c["bom-ref"]);
    expect(bomRefs.some((r) => r.includes(sample))).toBe(true);

    // Provenance invent-clean: property banners must not invent Met / fleet.
    for (const c of cbom.components ?? []) {
      for (const p of c.properties ?? []) {
        expect(claimsFleetCutoverOrExit5MetInvent(`${p.name}=${p.value}`)).toBe(
          false,
        );
      }
      // WP-DISCOVERY-HONEST: do not invent externalRef hashes/properties.
      for (const ref of c.externalReferences ?? []) {
        expect(ref.hashes).toBeUndefined();
        expect(ref.properties).toBeUndefined();
      }
    }

    const projection = projectDiscoveryInventoryForPlanning(inventory.assets, {
      rootPath: LAB,
      scannedAt: "2026-12-13T00:00:00.000Z",
    });
    assertPlanningProjectionHonesty(projection);
    expect(projection.mergesDualInventory).toBe(false);
  });
});
