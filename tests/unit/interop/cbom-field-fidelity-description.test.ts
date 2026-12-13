/**
 * CBOM-EX-039 — component description Wire→DTO fidelity (no invent).
 * Field-fidelity cycle id remains CBOM-EX-035.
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
    runId: partial.runId ?? "run-ex039",
    observedAt: partial.observedAt ?? "2026-01-01T00:00:00.000Z",
    scopeId: partial.scopeId ?? "scope-ex039",
    method: partial.method ?? "filesystem",
    observationKind: partial.observationKind ?? "DIRECTLY_OBSERVED",
    sourceReference: partial.sourceReference,
    contentFingerprint: partial.contentFingerprint ?? digest(4),
    confidence: partial.confidence ?? 0.8,
    confidenceBand: partial.confidenceBand ?? "direct-x509-parse",
    sharedProvenance: createLocalHarnessProvenance({
      id: `prov:${partial.collectorId}:ex039`,
      evidenceId: `ev:${partial.collectorId}:ex039`,
      digestHex: digest(11),
      producedBy: "cbom-ex-039-fixture",
      method: "unit",
      trustClass: "locally_reproducible",
    }),
  };
}

function descriptionInventory(): DiscoveryRunResult {
  const cert: CryptographicAsset = {
    assetId: "cert-ex039",
    assetType: "certificate",
    algorithm: "RSA-2048",
    roles: ["tls"],
    discoverySources: ["certificates"],
    firstObservedAt: "2026-01-01T00:00:01.000Z",
    lastObservedAt: "2026-01-01T00:00:01.000Z",
    evidence: [
      makeEvidence({
        collectorId: "certificates",
        sourceReference: "file://cert-ex039.pem",
      }),
    ],
    observationIds: ["obs-cert-039"],
    observationKind: "DIRECTLY_OBSERVED",
    quantumClassification: "QUANTUM_VULNERABLE",
    migrationPriority: 80,
    classificationReasons: [
      "rsa-2048 classical",
      "lab fixture — CBOM-EX-039",
    ],
    relatedAssetIds: [],
  };
  return {
    kind: "pqc-migrate-discovery-inventory",
    schemaVersion: DISCOVERY_SCHEMA_VERSION,
    packageVersion: DISCOVERY_PACKAGE_VERSION,
    runId: "run-ex039",
    startedAt: "2026-01-01T00:00:00.000Z",
    finishedAt: "2026-01-01T00:00:02.000Z",
    scope: {
      scopeId: "scope-ex039",
      filesystemRoots: [],
      passiveTelemetryRoots: [],
      tlsEndpoints: [],
      maxFileBytes: 1_000_000,
      maxFiles: 100,
      maxDepth: 8,
      concurrency: 1,
      timeoutMs: 5_000,
      followSymlinks: false,
      includeCollectors: ["certificates"],
      maxPassiveRecords: 0,
    },
    assets: [cert],
    failures: [],
    summary: {
      totalAssets: 1,
      byType: { certificate: 1 },
      quantumVulnerable: 1,
      quantumResistant: 0,
      inferredOnly: 0,
      collectorFailures: 0,
    },
    limitations: ["synthetic CBOM-EX-039 fixture"],
  };
}

describe("CBOM-EX-039 description Wire→DTO fidelity", () => {
  it("retains field-fidelity cycle id CBOM-EX-035", () => {
    expect(CBOM_FIELD_FIDELITY_CYCLE_ID).toBe("CBOM-EX-035");
  });

  it("scores component description from classificationReasons emit", () => {
    const inventory = descriptionInventory();
    const report = scoreDiscoveryCbomFieldFidelity(inventory);
    expect(report.ok).toBe(true);
    expect(report.cycleId).toBe("CBOM-EX-035");

    const descFindings = report.findings.filter((f) => f.axis === "description");
    expect(descFindings.length).toBeGreaterThan(0);
    expect(descFindings.every((f) => f.ok)).toBe(true);

    const doc = discoveryInventoryToCbom(inventory);
    expect(doc.components[0]?.description).toBe(
      "rsa-2048 classical; lab fixture — CBOM-EX-039",
    );
    const ingested = ingestCbom(doc);
    const cert = ingested.assets.find((a) => a.discoveryAssetId === "cert-ex039");
    expect(cert?.description).toBe(
      "rsa-2048 classical; lab fixture — CBOM-EX-039",
    );
  });

  it("does not invent description when wire omits it", () => {
    const inventory = descriptionInventory();
    inventory.assets = inventory.assets.map((a) => ({
      ...a,
      classificationReasons: [],
    }));
    const report = scoreDiscoveryCbomFieldFidelity(inventory);
    expect(report.ok).toBe(true);
    const desc = report.findings.filter((f) => f.axis === "description");
    expect(desc.every((f) => f.ok)).toBe(true);
    expect(desc.every((f) => /must not invent/i.test(f.detail))).toBe(true);

    const doc = discoveryInventoryToCbom(inventory);
    expect(doc.components[0]?.description).toBeUndefined();
    const ingested = ingestCbom(doc);
    const cert = ingested.assets.find((a) => a.discoveryAssetId === "cert-ex039");
    expect(cert?.description).toBeUndefined();
  });
});
