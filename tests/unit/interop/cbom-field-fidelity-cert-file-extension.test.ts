/**
 * CBOM-EX-044 — certificateFileExtension Wire→DTO fidelity (no invent).
 * Complements EX-022 XML. Prefer certificateFileExtension; deprecated
 * certificateExtension fallback. Field-fidelity cycle id remains CBOM-EX-035.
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
    runId: partial.runId ?? "run-ex044",
    observedAt: partial.observedAt ?? "2026-01-01T00:00:00.000Z",
    scopeId: partial.scopeId ?? "scope-ex044",
    method: partial.method ?? "filesystem",
    observationKind: partial.observationKind ?? "DIRECTLY_OBSERVED",
    sourceReference: partial.sourceReference,
    contentFingerprint: partial.contentFingerprint ?? digest(4),
    confidence: partial.confidence ?? 0.8,
    confidenceBand: partial.confidenceBand ?? "direct-x509-parse",
    sharedProvenance: createLocalHarnessProvenance({
      id: `prov:${partial.collectorId}:ex044`,
      evidenceId: `ev:${partial.collectorId}:ex044`,
      digestHex: digest(11),
      producedBy: "cbom-ex-044-fixture",
      method: "unit",
      trustClass: "locally_reproducible",
    }),
  };
}

function certInventory(): DiscoveryRunResult {
  const cert: CryptographicAsset = {
    assetId: "cert-ex044",
    assetType: "certificate",
    algorithm: "RSA-2048",
    signatureAlgorithm: "sha256WithRSAEncryption",
    roles: ["certificate-authentication"],
    subject: "CN=ex044.lab",
    issuer: "CN=lab-ca",
    serialNumber: "44:ab:cd",
    validFrom: "2026-01-01T00:00:00.000Z",
    validTo: "2027-01-01T00:00:00.000Z",
    fingerprintSha256: "cd".repeat(32),
    discoverySources: ["certificates"],
    firstObservedAt: "2026-01-01T00:00:01.000Z",
    lastObservedAt: "2026-01-01T00:00:01.000Z",
    evidence: [
      makeEvidence({
        collectorId: "certificates",
        sourceReference: "file:///lab/ex044.pem",
      }),
    ],
    observationIds: ["obs-cert-044"],
    observationKind: "DIRECTLY_OBSERVED",
    quantumClassification: "QUANTUM_VULNERABLE",
    migrationPriority: 70,
    classificationReasons: ["fixture — CBOM-EX-044"],
    relatedAssetIds: [],
  };
  return {
    kind: "pqc-migrate-discovery-inventory",
    schemaVersion: DISCOVERY_SCHEMA_VERSION,
    packageVersion: DISCOVERY_PACKAGE_VERSION,
    runId: "run-ex044",
    startedAt: "2026-01-01T00:00:00.000Z",
    finishedAt: "2026-01-01T00:00:02.000Z",
    scope: {
      scopeId: "scope-ex044",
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
    limitations: ["synthetic CBOM-EX-044 fixture"],
  };
}

describe("CBOM-EX-044 certificateFileExtension Wire→DTO fidelity", () => {
  it("retains field-fidelity cycle id CBOM-EX-035", () => {
    expect(CBOM_FIELD_FIDELITY_CYCLE_ID).toBe("CBOM-EX-035");
  });

  it("ingests certificateFileExtension from wire (prefer over deprecated)", () => {
    const inv = certInventory();
    const doc = discoveryInventoryToCbom(inv, { specVersion: "1.7" });
    for (const c of doc.components ?? []) {
      if (c.cryptoProperties?.certificateProperties) {
        c.cryptoProperties.certificateProperties.certificateFileExtension =
          "pem";
        c.cryptoProperties.certificateProperties.certificateExtension = "crt";
      }
    }

    const ingested = ingestCbom(doc);
    const dto = ingested.assets.find((a) => a.discoveryAssetId === "cert-ex044");
    expect(dto?.certificateFileExtension).toBe("pem");

    const report = scoreDiscoveryCbomFieldFidelity(inv, {
      document: doc,
      specVersion: "1.7",
    });
    expect(report.cycleId).toBe("CBOM-EX-035");
    expect(report.ok).toBe(true);
    const axes = report.findings.filter(
      (f) => f.axis === "certificateFileExtension",
    );
    expect(axes.length).toBeGreaterThan(0);
    expect(axes.every((f) => f.ok)).toBe(true);
  });

  it("falls back to deprecated certificateExtension when fileExtension omitted", () => {
    const inv = certInventory();
    const doc = discoveryInventoryToCbom(inv, { specVersion: "1.7" });
    for (const c of doc.components ?? []) {
      if (c.cryptoProperties?.certificateProperties) {
        delete c.cryptoProperties.certificateProperties.certificateFileExtension;
        c.cryptoProperties.certificateProperties.certificateExtension = "der";
      }
    }

    const ingested = ingestCbom(doc);
    const dto = ingested.assets.find((a) => a.discoveryAssetId === "cert-ex044");
    expect(dto?.certificateFileExtension).toBe("der");

    const report = scoreDiscoveryCbomFieldFidelity(inv, {
      document: doc,
      specVersion: "1.7",
    });
    expect(report.ok).toBe(true);
    const axes = report.findings.filter(
      (f) => f.axis === "certificateFileExtension",
    );
    expect(axes.every((f) => f.ok)).toBe(true);
  });

  it("does not invent certificateFileExtension when wire omits both", () => {
    const inv = certInventory();
    const doc = discoveryInventoryToCbom(inv, { specVersion: "1.7" });
    for (const c of doc.components ?? []) {
      if (c.cryptoProperties?.certificateProperties) {
        delete c.cryptoProperties.certificateProperties.certificateFileExtension;
        delete c.cryptoProperties.certificateProperties.certificateExtension;
      }
    }

    const ingested = ingestCbom(doc);
    const dto = ingested.assets.find((a) => a.discoveryAssetId === "cert-ex044");
    expect(dto?.certificateFileExtension).toBeUndefined();

    const report = scoreDiscoveryCbomFieldFidelity(inv, {
      document: doc,
      specVersion: "1.7",
    });
    expect(report.ok).toBe(true);
    const axes = report.findings.filter(
      (f) => f.axis === "certificateFileExtension",
    );
    expect(axes.every((f) => f.ok)).toBe(true);
    expect(axes.every((f) => /must not invent/i.test(f.detail))).toBe(true);
  });
});
