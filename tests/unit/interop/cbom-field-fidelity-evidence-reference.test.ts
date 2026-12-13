/**
 * CBOM-EX-043 — evidenceReference Wire→DTO fidelity (no invent URL).
 * Complements EX-038 externalReferences XML. Field-fidelity cycle id
 * remains CBOM-EX-035.
 */
import { describe, expect, it } from "vitest";
import {
  CBOM_FIELD_FIDELITY_CYCLE_ID,
  DISCOVERY_PACKAGE_VERSION,
  DISCOVERY_SCHEMA_VERSION,
  discoveryInventoryToCbom,
  scoreDiscoveryCbomFieldFidelity,
} from "../../../discovery";
import type {
  CryptographicAsset,
  DiscoveryEvidence,
  DiscoveryRunResult,
} from "../../../capabilities/discovery/types";
import { createLocalHarnessProvenance } from "../../../shared/domain/evidence";
import { ingestCbom } from "../../../core/interop/cbom";

function digest(n: number): string {
  return n.toString(16).padStart(2, "0").repeat(32);
}

function makeEvidence(
  partial: Partial<DiscoveryEvidence> &
    Pick<DiscoveryEvidence, "collectorId" | "sourceReference">,
): DiscoveryEvidence {
  return {
    collectorId: partial.collectorId,
    collectorVersion: partial.collectorVersion ?? "0.1.0",
    runId: partial.runId ?? "run-ex043",
    observedAt: partial.observedAt ?? "2026-01-01T00:00:00.000Z",
    scopeId: partial.scopeId ?? "scope-ex043",
    method: partial.method ?? "passive-network",
    observationKind: partial.observationKind ?? "DIRECTLY_OBSERVED",
    sourceReference: partial.sourceReference,
    contentFingerprint: partial.contentFingerprint ?? digest(4),
    confidence: partial.confidence ?? 0.8,
    confidenceBand: partial.confidenceBand ?? "passive-tls-observe",
    sharedProvenance: createLocalHarnessProvenance({
      id: `prov:${partial.collectorId}:ex043`,
      evidenceId: `ev:${partial.collectorId}:ex043`,
      digestHex: digest(11),
      producedBy: "cbom-ex-043-fixture",
      method: "unit",
      trustClass: "locally_reproducible",
    }),
  };
}

function evidenceReferenceInventory(
  withEndpoint: boolean,
): DiscoveryRunResult {
  const tls: CryptographicAsset = {
    assetId: "tls-ex043",
    assetType: "tls-endpoint",
    algorithm: "X25519",
    negotiatedKeyExchange: "X25519",
    protocol: "TLS",
    protocolVersion: "1.3",
    roles: ["tls"],
    discoverySources: ["tls-endpoint"],
    firstObservedAt: "2026-01-01T00:00:01.000Z",
    lastObservedAt: "2026-01-01T00:00:01.000Z",
    evidence: [
      makeEvidence({
        collectorId: "tls-endpoint",
        sourceReference: withEndpoint
          ? "tls://svc.ex043.example:443"
          : "lab://ex043",
      }),
    ],
    observationIds: ["obs-tls-043"],
    observationKind: "DIRECTLY_OBSERVED",
    quantumClassification: "QUANTUM_VULNERABLE",
    migrationPriority: 70,
    classificationReasons: ["tls lab fixture — CBOM-EX-043"],
    relatedAssetIds: [],
    ...(withEndpoint ? { endpoint: "svc.ex043.example:443" } : {}),
  };
  return {
    kind: "pqc-migrate-discovery-inventory",
    schemaVersion: DISCOVERY_SCHEMA_VERSION,
    packageVersion: DISCOVERY_PACKAGE_VERSION,
    runId: "run-ex043",
    startedAt: "2026-01-01T00:00:00.000Z",
    finishedAt: "2026-01-01T00:00:02.000Z",
    scope: {
      scopeId: "scope-ex043",
      filesystemRoots: [],
      passiveTelemetryRoots: [],
      tlsEndpoints: [],
      maxFileBytes: 1_000_000,
      maxFiles: 100,
      maxDepth: 8,
      concurrency: 1,
      timeoutMs: 5_000,
      followSymlinks: false,
      includeCollectors: ["tls-endpoint"],
      maxPassiveRecords: 0,
    },
    assets: [tls],
    failures: [],
    summary: {
      totalAssets: 1,
      byType: { "tls-endpoint": 1 },
      quantumVulnerable: 1,
      quantumResistant: 0,
      inferredOnly: 0,
      collectorFailures: 0,
    },
    limitations: ["synthetic CBOM-EX-043 fixture"],
  };
}

describe("CBOM-EX-043 evidenceReference Wire→DTO fidelity", () => {
  it("retains field-fidelity cycle id CBOM-EX-035", () => {
    expect(CBOM_FIELD_FIDELITY_CYCLE_ID).toBe("CBOM-EX-035");
  });

  it("scores evidenceReference from wire externalReferences URL", () => {
    const inventory = evidenceReferenceInventory(true);
    const report = scoreDiscoveryCbomFieldFidelity(inventory);
    expect(report.ok).toBe(true);
    expect(report.cycleId).toBe("CBOM-EX-035");

    const findings = report.findings.filter(
      (f) => f.axis === "evidenceReference",
    );
    expect(findings.length).toBeGreaterThan(0);
    expect(findings.every((f) => f.ok)).toBe(true);

    const doc = discoveryInventoryToCbom(inventory);
    expect(doc.components[0]?.externalReferences?.[0]?.url).toBe(
      "tls://svc.ex043.example:443",
    );
    const ingested = ingestCbom(doc);
    const asset = ingested.assets.find(
      (a) => a.discoveryAssetId === "tls-ex043",
    );
    expect(asset?.evidenceReference).toBe("tls://svc.ex043.example:443");
  });

  it("does not invent tls:// URL when wire omits externalReferences", () => {
    const inventory = evidenceReferenceInventory(false);
    const report = scoreDiscoveryCbomFieldFidelity(inventory);
    expect(report.ok).toBe(true);
    const findings = report.findings.filter(
      (f) => f.axis === "evidenceReference",
    );
    expect(findings.every((f) => f.ok)).toBe(true);
    expect(findings.every((f) => /bom-ref fallback/i.test(f.detail))).toBe(
      true,
    );

    const doc = discoveryInventoryToCbom(inventory);
    expect(doc.components[0]?.externalReferences).toBeUndefined();
    const ingested = ingestCbom(doc);
    const asset = ingested.assets.find(
      (a) => a.discoveryAssetId === "tls-ex043",
    );
    expect(asset?.evidenceReference).toBe("pqcmigrate:discovery:tls-ex043");
  });
});
