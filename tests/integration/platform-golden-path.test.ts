/**
 * CRI-DISCOVERY-PLAN-GOLDEN-PATH-01 — end-to-end integration.
 *
 * runDiscovery → inventory → identity → CBOM → schema → assessment → plan
 * via registered collectors on the discovery-lab fixture estate.
 */
import { describe, expect, it } from "vitest";
import path from "node:path";
import {
  listCollectors,
  runDiscovery,
  discoveryInventoryToCbom,
  assessAndPlanFromDiscoveryInventory,
  projectDiscoveryInventoryForPlanning,
  assertPlanningProjectionHonesty,
  createModelAAssetRef,
  createModelBAssetRef,
  inventoryAssetIdsEqual,
  refuseCrossModelMerge,
} from "../../discovery";
import { validateCbomAgainstOfficialSchema } from "../../core/interop/cbom/schema-validate";
import { planningImpliesExecution } from "../../capabilities/pqc_migration/boundary";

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

describe("CRI-DISCOVERY-PLAN-GOLDEN-PATH-01 platform spine", () => {
  it("chains registered collectors → CBOM → assess → plan with correlated ids", async () => {
    const registered = new Set(listCollectors().map((c) => c.id));
    for (const id of GOLDEN_COLLECTORS) {
      expect(registered.has(id)).toBe(true);
    }

    const inventory = await runDiscovery({
      filesystemRoots: [LAB],
      passiveTelemetryRoots: [path.join(LAB, "passive-telemetry")],
      includeCollectors: [...GOLDEN_COLLECTORS],
    });

    expect(inventory.kind).toBe("pqc-migrate-discovery-inventory");
    expect(inventory.assets.length).toBeGreaterThanOrEqual(4);

    const collectorHits = new Set(
      inventory.assets.flatMap((a) => a.discoverySources),
    );
    // Require each named REGISTRY collector (L-COLLECTOR-OR hygiene).
    // passive-network assets tag as passive-network:<source> (zeek/suricata/netflow).
    for (const id of GOLDEN_COLLECTORS) {
      const hit =
        collectorHits.has(id) ||
        (id === "passive-network" &&
          [...collectorHits].some((s) => s.startsWith("passive-network:")));
      expect(hit).toBe(true);
    }

    // Identity: every asset has stable assetId; repeated run is deterministic.
    const ids1 = inventory.assets.map((a) => a.assetId).sort();
    expect(ids1.every((id) => id.length >= 16)).toBe(true);
    const again = await runDiscovery({
      filesystemRoots: [LAB],
      passiveTelemetryRoots: [path.join(LAB, "passive-telemetry")],
      includeCollectors: [...GOLDEN_COLLECTORS],
    });
    expect(again.assets.map((a) => a.assetId).sort()).toEqual(ids1);

    const cbom = discoveryInventoryToCbom(inventory);
    const schema = validateCbomAgainstOfficialSchema(cbom);
    expect(schema.ok).toBe(true);
    expect(schema.authoritative).toBe(true);

    const result = assessAndPlanFromDiscoveryInventory(inventory, {
      rootPath: LAB,
      scannedAt: "2026-12-11T00:00:00.000Z",
      riskPosture: "baseline",
    });

    expect(result.goldenPathId).toBe("CRI-DISCOVERY-PLAN-GOLDEN-PATH-01");
    expect(result.mergesDualInventory).toBe(false);
    expect(result.planningImpliesExecution).toBe(false);
    expect(planningImpliesExecution()).toBe(false);
    expect(result.projection.promotesToConfirmed).toBe(false);
    expect(result.projection.crossModelEquivalence).toBe("not_asserted");
    assertPlanningProjectionHonesty(result.projection);

    expect(result.correlatedAssetIds.length).toBeGreaterThan(0);
    for (const id of result.correlatedAssetIds) {
      expect(inventory.assets.some((a) => a.assetId === id)).toBe(true);
      expect(
        (result.cbom.components ?? []).some(
          (c) => c["bom-ref"] === `pqcmigrate:discovery:${id}`,
        ),
      ).toBe(true);
      expect(
        result.assessment.assets.some((a) => a.dependencyId === id),
      ).toBe(true);
      expect(result.plan.sequence.some((s) => s.dependencyId === id)).toBe(
        true,
      );
    }

    // Provenance / trust labels survive projection.
    for (const c of result.projection.correlations) {
      expect(c.trustLabels).toContain("trustPromotion:CONFIRMED=forbidden");
      expect(c.observationKind).toBeTruthy();
      expect(c.discoverySources.length).toBeGreaterThan(0);
    }

    // ADR 0002: Model A/B remain separate even when opaque ids match.
    const sample = result.correlatedAssetIds[0]!;
    const aRef = createModelAAssetRef(sample);
    const bRef = createModelBAssetRef(sample);
    expect(inventoryAssetIdsEqual(aRef, bRef)).toBe(false);
    expect(() => refuseCrossModelMerge(aRef, bRef)).toThrow(/ADR 0002/);

    // Plan honesty: never auto-replace (L-ASSERT — real forbid notes / bridge flags).
    expect(result.planningImpliesExecution).toBe(false);
    expect(planningImpliesExecution()).toBe(false);
    expect(
      result.plan.notes.some((n) =>
        /do not.*auto-replace|never auto-replace/i.test(n),
      ),
    ).toBe(true);
    expect(
      result.plan.checkpoints.some((c) =>
        /never auto-replace production certs/i.test(c),
      ),
    ).toBe(true);
    expect(
      result.plan.sequence.every(
        (s) =>
          !/auto-replace/i.test(s.action) ||
          /never auto-replace/i.test(s.action),
      ),
    ).toBe(true);
    expect(result.plan.hybridRole).toBe("transition-only");
  });

  it("projection is deterministic for fixed inventory + scannedAt", async () => {
    const inventory = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["certificates", "jwks", "ssh"],
    });
    const a = projectDiscoveryInventoryForPlanning(inventory.assets, {
      rootPath: LAB,
      scannedAt: "2026-12-11T00:00:00.000Z",
    });
    const b = projectDiscoveryInventoryForPlanning(inventory.assets, {
      rootPath: LAB,
      scannedAt: "2026-12-11T00:00:00.000Z",
    });
    expect(a.discovery.dependencies.map((d) => d.id)).toEqual(
      b.discovery.dependencies.map((d) => d.id),
    );
    expect(a.correlations.map((c) => c.modelBAssetId)).toEqual(
      b.correlations.map((c) => c.modelBAssetId),
    );
    expect(JSON.stringify(a.discovery.dependencies)).toBe(
      JSON.stringify(b.discovery.dependencies),
    );
  });
});
