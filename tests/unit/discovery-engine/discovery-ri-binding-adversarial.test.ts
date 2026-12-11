/**
 * CRI-DISCOVERY-RI-BINDING-01 — adversarial honesty / fail-closed tests.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  assertDiscoveryRiBindingHonesty,
  bindDiscoveryInventoryToRiApplicability,
  projectDiscoveryInventoryForRi,
  assertDiscoveryRiProjectionHonesty,
} from "../../../discovery";
import { assertNoSilentFamilyApplicable } from "../../../cri";
import type { DiscoveryRunResult } from "../../../discovery";

const REPO = path.resolve(".");

function syntheticInventory(
  assets: DiscoveryRunResult["assets"],
): DiscoveryRunResult {
  return {
    kind: "pqc-migrate-discovery-inventory",
    schemaVersion: "1.0.0",
    packageVersion: "0.1.0",
    runId: "adv-ri-bind",
    startedAt: "2026-12-11T00:00:00.000Z",
    finishedAt: "2026-12-11T00:00:00.000Z",
    scope: {
      scopeId: "adv",
      filesystemRoots: ["/tmp/lab"],
      passiveTelemetryRoots: [],
      tlsEndpoints: [],
      maxDepth: 8,
      maxFiles: 100,
      maxFileBytes: 1_000_000,
      concurrency: 1,
      timeoutMs: 30_000,
      followSymlinks: false,
      includeCollectors: ["source-code"],
      maxPassiveRecords: 0,
    },
    assets,
    failures: [],
    summary: {
      totalAssets: assets.length,
      byType: {},
      quantumVulnerable: 0,
      quantumResistant: 0,
      inferredOnly: assets.length,
      collectorFailures: 0,
    },
    limitations: ["adversarial synthetic inventory — lab only"],
  } as DiscoveryRunResult;
}

describe("CRI-DISCOVERY-RI-BINDING-01 adversarial", () => {
  it("family-only projection never yields silent APPLICABLE", () => {
    const projection = projectDiscoveryInventoryForRi([
      {
        assetId: "fam-only",
        algorithm: "ML-KEM",
        algorithmFamily: "ML-KEM",
      },
    ]);
    assertDiscoveryRiProjectionHonesty(projection);
    expect(projection.assets[0].parameterSetId).toBeUndefined();
  });

  it("rejects READY / CONFIRMED invent on binding result shape", async () => {
    const storeRoot = mkdtempSync(path.join(tmpdir(), "cri-ri-adv-"));
    const inventory = syntheticInventory([
      {
        assetId: "mlkem-512-lab",
        assetType: "source-reference",
        algorithm: "ML-KEM-512",
        algorithmFamily: "ML-KEM",
        parameterSet: "ML-KEM-512",
        roles: ["key-encapsulation"],
        discoverySources: ["source-code"],
        firstObservedAt: "2026-12-11T00:00:00.000Z",
        lastObservedAt: "2026-12-11T00:00:00.000Z",
        evidence: [],
        observationIds: ["o1"],
        observationKind: "UNKNOWN",
        quantumClassification: "UNKNOWN",
        migrationPriority: 10,
        classificationReasons: [],
        relatedAssetIds: [],
        sourceLocation: "lab://mlkem-512",
      },
      {
        assetId: "rsa-row",
        assetType: "certificate",
        algorithm: "RSA-2048",
        algorithmFamily: "RSA",
        keySize: 2048,
        roles: ["tls"],
        discoverySources: ["certificates"],
        firstObservedAt: "2026-12-11T00:00:00.000Z",
        lastObservedAt: "2026-12-11T00:00:00.000Z",
        evidence: [],
        observationIds: ["o2"],
        observationKind: "DIRECTLY_OBSERVED",
        quantumClassification: "QUANTUM_VULNERABLE",
        migrationPriority: 80,
        classificationReasons: [],
        relatedAssetIds: [],
        sourceLocation: "lab://rsa",
      },
    ]);

    const result = bindDiscoveryInventoryToRiApplicability(inventory, {
      rootPath: "/tmp/lab",
      repoRoot: REPO,
      storeRoot,
      validateOfficialSchema: false,
    });

    assertDiscoveryRiBindingHonesty(result);
    assertNoSilentFamilyApplicable(result.determinations);

    expect(result.sourceTrustClass).toBe("QUARANTINED");
    expect(JSON.stringify(result)).not.toMatch(/CONTINUOUS_INGESTION_READY/);
    expect(result.readinessClaim).toBeNull();
    expect(result.organizationalConfirmed).toBe(false);
    expect(result.promotesToConfirmed).toBe(false);
    expect(
      result.determinations.every((d) => d.verdict !== "APPLICABLE"),
    ).toBe(true);

    const forged = {
      ...result,
      readinessClaim: "CONTINUOUS_INGESTION_READY",
      continuousIngestionReady: true,
      promotesToConfirmed: true,
      organizationalConfirmed: true,
    };
    expect(() =>
      assertDiscoveryRiBindingHonesty(forged as unknown as typeof result),
    ).toThrow();
  });

  it("refuses risk feed when authorize token is not YES", async () => {
    const storeRoot = mkdtempSync(path.join(tmpdir(), "cri-ri-adv2-"));
    const inventory = syntheticInventory([
      {
        assetId: "mlkem-512-lab",
        assetType: "source-reference",
        algorithm: "ML-KEM-512",
        algorithmFamily: "ML-KEM",
        parameterSet: "ML-KEM-512",
        roles: ["key-encapsulation"],
        discoverySources: ["source-code"],
        firstObservedAt: "2026-12-11T00:00:00.000Z",
        lastObservedAt: "2026-12-11T00:00:00.000Z",
        evidence: [],
        observationIds: ["o1"],
        observationKind: "UNKNOWN",
        quantumClassification: "UNKNOWN",
        migrationPriority: 10,
        classificationReasons: [],
        relatedAssetIds: [],
        sourceLocation: "lab://mlkem-512",
      },
    ]);
    const result = bindDiscoveryInventoryToRiApplicability(inventory, {
      rootPath: "/tmp/lab",
      repoRoot: REPO,
      storeRoot,
      validateOfficialSchema: false,
      authorizeRiskAnnotationFeed: "yes",
    });
    expect(result.riskFeedAuthorized).toBe(false);
    expect(result.assessmentWithRiFeed).toBeUndefined();
  });
});
