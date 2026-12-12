/**
 * CRI-DISCOVERY-RI-BINDING-01 — discovery inventory → RI applicability → optional Risk.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  runDiscovery,
  bindDiscoveryInventoryToRiApplicability,
  assertDiscoveryRiBindingHonesty,
  AUTHORIZE_RI_RISK_ANNOTATION_FEED,
  RI_CATALOG_IDS,
  inventoryAssetIdsEqual,
  createModelAAssetRef,
  createModelBAssetRef,
  refuseCrossModelMerge,
} from "../../discovery";
import { CATALOG_SEEDS } from "../../cri";

const LAB = path.resolve("examples/discovery-lab");
const REPO = path.resolve(".");

const RI_COLLECTORS = [
  "certificates",
  "jwks",
  "source-code",
  "ssh",
  "tls-config",
] as const;

describe("CRI-DISCOVERY-RI-BINDING-01 platform binding", () => {
  it("maps discovery assetIds into RI determinations and assess/plan correlation", async () => {
    const storeRoot = mkdtempSync(path.join(tmpdir(), "cri-ri-bind-"));
    const inventory = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: [...RI_COLLECTORS],
    });

    expect(inventory.assets.some((a) => a.algorithmFamily === "ML-KEM")).toBe(
      true,
    );
    expect(
      inventory.assets.some(
        (a) =>
          a.parameterSet === "ML-KEM-512" ||
          a.algorithm === "ML-KEM-512",
      ),
    ).toBe(true);

    const result = bindDiscoveryInventoryToRiApplicability(inventory, {
      rootPath: LAB,
      repoRoot: REPO,
      storeRoot,
      riskPosture: "baseline",
      authorizeRiskAnnotationFeed: AUTHORIZE_RI_RISK_ANNOTATION_FEED,
    });

    assertDiscoveryRiBindingHonesty(result);
    expect(result.bindingId).toBe("CRI-DISCOVERY-RI-BINDING-01");
    expect(result.sourceTrustClass).toBe("QUARANTINED");
    expect(result.promotesToConfirmed).toBe(false);
    expect(result.readinessClaim).toBeNull();
    expect(result.continuousIngestionReady).toBe(false);
    expect(result.organizationalConfirmed).toBe(false);
    expect(result.riskFeedAuthorized).toBe(true);

    expect(result.correlatedAssetIds.length).toBeGreaterThan(0);
    for (const id of result.correlatedAssetIds) {
      expect(inventory.assets.some((a) => a.assetId === id)).toBe(true);
      expect(result.matchInputs.some((a) => a.assetId === id)).toBe(true);
    }

    const exact = result.determinations.find(
      (d) =>
        d.parameterSetId === CATALOG_SEEDS.ps512 &&
        d.matchQuality === "EXACT",
    );
    expect(exact).toBeTruthy();
    expect(exact!.verdict).not.toBe("APPLICABLE");
    expect(inventory.assets.some((a) => a.assetId === exact!.assetId)).toBe(
      true,
    );

    const mlkem768 = result.riProjection.assets.find(
      (a) => a.publishedParameterName === "ML-KEM-768",
    );
    if (mlkem768) {
      expect(mlkem768.parameterSetId).toBe(RI_CATALOG_IDS.ps768);
      const det = result.determinations.find(
        (d) => d.assetId === mlkem768.assetId,
      );
      expect(det?.matchQuality).toBe("PARTIAL_PARAMS");
      expect(det?.verdict).not.toBe("APPLICABLE");
    }

    expect(result.goldenPath).toBeTruthy();
    expect(result.goldenPath!.mergesDualInventory).toBe(false);
    for (const id of result.goldenPath!.correlatedAssetIds.slice(0, 5)) {
      expect(inventory.assets.some((a) => a.assetId === id)).toBe(true);
    }

    expect(result.assessmentWithRiFeed).toBeTruthy();
    const fed = result.assessmentWithRiFeed!.assets.filter((a) =>
      a.rationale.some((r) => r.includes("[RI-FEED operator-authorized]")),
    );
    expect(fed.length).toBeGreaterThan(0);
    expect(result.assessmentWithRiFeed!.disclaimer).toMatch(
      /do not declare production vulnerabilities/i,
    );

    // W1: authorized feed applies deterministic lab priority ranking deltas.
    expect(result.rankingFeedApplied).toBe(true);
    expect(result.rankingDeltas.length).toBeGreaterThan(0);
    expect(
      result.rankingDeltas.every(
        (d) => d.promotesToConfirmed === false && d.vulnerabilityDeclared === false,
      ),
    ).toBe(true);
    const baselineById = new Map(
      result.goldenPath!.assessment.assets.map((a) => [a.dependencyId, a]),
    );
    const rankedAsset = result.assessmentWithRiFeed!.assets.find((a) =>
      (a.factors.riApplicabilityPriority ?? 0) > 0,
    );
    expect(rankedAsset).toBeTruthy();
    const before = baselineById.get(rankedAsset!.dependencyId)!;
    expect(rankedAsset!.score).toBeGreaterThan(before.score);
    expect(rankedAsset!.rationale.some((r) => r.includes("[RI-RANKING"))).toBe(
      true,
    );

    // ADR 0002 — same string id is not cross-model equal; merge refused.
    const sampleId = result.correlatedAssetIds[0];
    expect(
      inventoryAssetIdsEqual(
        createModelAAssetRef(sampleId),
        createModelBAssetRef(sampleId),
      ),
    ).toBe(false);
    expect(() =>
      refuseCrossModelMerge(
        createModelAAssetRef(sampleId),
        createModelBAssetRef(sampleId),
      ),
    ).toThrow();
  });

  it("does not attach risk feed without operator authorization", async () => {
    const storeRoot = mkdtempSync(path.join(tmpdir(), "cri-ri-bind-noauth-"));
    const inventory = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: [...RI_COLLECTORS],
    });
    const result = bindDiscoveryInventoryToRiApplicability(inventory, {
      rootPath: LAB,
      repoRoot: REPO,
      storeRoot,
    });
    assertDiscoveryRiBindingHonesty(result);
    expect(result.riskFeedAuthorized).toBe(false);
    expect(result.assessmentWithRiFeed).toBeUndefined();
    expect(result.rankingFeedApplied).toBe(false);
    expect(result.rankingDeltas).toEqual([]);
    expect(result.goldenPath!.assessment.assets.every(
      (a) => !a.rationale.some((r) => r.includes("[RI-FEED")),
    )).toBe(true);
  });
});
