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
  noteClaimsDiscoveryRiInvent,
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

  it("L-RI-INVENT-SOT / L-RI-VOCAB-INVENT-01: READY/CONFIRMED/vuln invent", () => {
    const rows = [
      "CONTINUOUS_INGESTION_READY",
      "org CONFIRMED",
      "promotes to CONFIRMED",
      "CONFIRMED by org",
      "organizationally CONFIRMED",
      "continuous ingestion ready",
      "continuous ingestion is ready now",
      "merges dual inventories",
      "practical exploitability confirmed",
      "practical vulnerability confirmed",
      "production vulnerability declaration",
      "production vulnerability confirmed",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryRiInvent(row), row).toBe(true);
    }
    expect(noteClaimsDiscoveryRiInvent("Not CONTINUOUS_INGESTION_READY")).toBe(
      false,
    );
    expect(noteClaimsDiscoveryRiInvent("not org CONFIRMED")).toBe(false);
    expect(
      noteClaimsDiscoveryRiInvent(
        "ASSERTED_UNVERIFIED lab research — not a vulnerability declaration",
      ),
    ).toBe(false);
  });

  it("L-RI-VOCAB-INVENT-02: Model A and/& B inventories invent", () => {
    const rows = [
      "Merges Model A and B inventories",
      "Merges Model A & B inventories",
      "merges Model A&B inventory",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryRiInvent(row), row).toBe(true);
    }
    expect(
      noteClaimsDiscoveryRiInvent("never Merges Model A & B inventories"),
    ).toBe(false);
  });

  it("L-RI-VOCAB-INVENT-03: org is CONFIRMED · practical exploitability is confirmed", () => {
    const rows = [
      "org is CONFIRMED",
      "practical exploitability is confirmed",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryRiInvent(row), row).toBe(true);
    }
    expect(noteClaimsDiscoveryRiInvent("never org is CONFIRMED")).toBe(false);
    expect(
      noteClaimsDiscoveryRiInvent(
        "never practical exploitability is confirmed",
      ),
    ).toBe(false);
  });

  it("L-RI-VOCAB-INVENT-04: shall/will be · organization is · got/remains/shall be confirmed", () => {
    const rows = [
      "org shall be CONFIRMED",
      "org will be CONFIRMED",
      "organization is CONFIRMED",
      "practical exploitability got confirmed",
      "practical exploitability remains confirmed",
      "practical exploitability shall be confirmed",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryRiInvent(row), row).toBe(true);
    }
    expect(noteClaimsDiscoveryRiInvent("never org shall be CONFIRMED")).toBe(
      false,
    );
    expect(
      noteClaimsDiscoveryRiInvent(
        "never practical exploitability remains confirmed",
      ),
    ).toBe(false);
  });

  it("L-RI-VOCAB-INVENT-05: remains/must/should/already is · becomes/must be/stays confirmed", () => {
    const rows = [
      "org remains CONFIRMED",
      "org must be CONFIRMED",
      "org should be CONFIRMED",
      "org already is CONFIRMED",
      "practical exploitability becomes confirmed",
      "practical exploitability must be confirmed",
      "practical exploitability stays confirmed",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryRiInvent(row), row).toBe(true);
    }
    expect(noteClaimsDiscoveryRiInvent("never org remains CONFIRMED")).toBe(
      false,
    );
    expect(
      noteClaimsDiscoveryRiInvent(
        "never practical exploitability stays confirmed",
      ),
    ).toBe(false);
  });

  it("L-RI-VOCAB-INVENT-06: becomes/stays/proves/will remain · turns into/will remain/proves/already is", () => {
    const rows = [
      "org becomes CONFIRMED",
      "org stays CONFIRMED",
      "org proves CONFIRMED",
      "org will remain CONFIRMED",
      "organization remains CONFIRMED",
      "practical exploitability turns into confirmed",
      "practical exploitability will remain confirmed",
      "practical exploitability proves confirmed",
      "practical exploitability already is confirmed",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryRiInvent(row), row).toBe(true);
    }
    expect(noteClaimsDiscoveryRiInvent("never org stays CONFIRMED")).toBe(
      false,
    );
    expect(
      noteClaimsDiscoveryRiInvent(
        "never practical exploitability will remain confirmed",
      ),
    ).toBe(false);
  });

  it("L-RI-VOCAB-INVENT-07: turns into/already stays/has become · ends up/proves to be/will stay/is sure to be", () => {
    const rows = [
      "org turns into CONFIRMED",
      "org already stays CONFIRMED",
      "org is sure to be CONFIRMED",
      "org has become CONFIRMED",
      "organization becomes CONFIRMED",
      "organization will remain CONFIRMED",
      "practical exploitability ends up confirmed",
      "practical exploitability proves to be confirmed",
      "practical exploitability will stay confirmed",
      "practical exploitability is sure to be confirmed",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryRiInvent(row), row).toBe(true);
    }
    expect(
      noteClaimsDiscoveryRiInvent("never org has become CONFIRMED"),
    ).toBe(false);
    expect(
      noteClaimsDiscoveryRiInvent(
        "never practical exploitability will stay confirmed",
      ),
    ).toBe(false);
  });

  it("L-RI-VOCAB-INVENT-08: ends up/proves to be/will stay/shall remain · comes out/turns out/finishes as/shall stay", () => {
    const rows = [
      "org ends up CONFIRMED",
      "org proves to be CONFIRMED",
      "org will stay CONFIRMED",
      "org shall remain CONFIRMED",
      "organization turns into CONFIRMED",
      "organization has become CONFIRMED",
      "practical exploitability comes out confirmed",
      "practical exploitability turns out confirmed",
      "practical exploitability finishes as confirmed",
      "practical exploitability shall stay confirmed",
    ];
    for (const row of rows) {
      expect(noteClaimsDiscoveryRiInvent(row), row).toBe(true);
    }
    expect(noteClaimsDiscoveryRiInvent("never org will stay CONFIRMED")).toBe(
      false,
    );
    expect(
      noteClaimsDiscoveryRiInvent(
        "never practical exploitability shall stay confirmed",
      ),
    ).toBe(false);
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
