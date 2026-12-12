/**
 * CBOM-EX-031 — Wire→DTO certificate identity / validity / format fidelity.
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
    runId: partial.runId ?? "run-ex031",
    observedAt: partial.observedAt ?? "2026-01-01T00:00:00.000Z",
    scopeId: partial.scopeId ?? "scope-ex031",
    method: partial.method ?? "filesystem",
    observationKind: partial.observationKind ?? "DIRECTLY_OBSERVED",
    sourceReference: partial.sourceReference,
    contentFingerprint: partial.contentFingerprint ?? digest(4),
    confidence: partial.confidence ?? 0.8,
    confidenceBand: partial.confidenceBand ?? "direct-x509-parse",
    sharedProvenance: createLocalHarnessProvenance({
      id: `prov:${partial.collectorId}:ex031`,
      evidenceId: `ev:${partial.collectorId}:ex031`,
      digestHex: digest(11),
      producedBy: "cbom-ex-031-fixture",
      method: "unit",
      trustClass: "locally_reproducible",
    }),
  };
}

function certInventory(): DiscoveryRunResult {
  const cert: CryptographicAsset = {
    assetId: "cert-ex031",
    assetType: "certificate",
    algorithm: "RSA-2048",
    signatureAlgorithm: "sha256WithRSAEncryption",
    roles: ["certificate-authentication"],
    subject: "CN=ex031.lab",
    issuer: "CN=lab-ca",
    serialNumber: "01:ab:cd",
    validFrom: "2026-01-01T00:00:00.000Z",
    validTo: "2027-01-01T00:00:00.000Z",
    fingerprintSha256: "ab".repeat(32),
    discoverySources: ["certificates"],
    firstObservedAt: "2026-01-01T00:00:01.000Z",
    lastObservedAt: "2026-01-01T00:00:01.000Z",
    evidence: [
      makeEvidence({
        collectorId: "certificates",
        sourceReference: "file:///lab/ex031.pem",
      }),
    ],
    observationIds: ["obs-cert-031"],
    observationKind: "DIRECTLY_OBSERVED",
    quantumClassification: "QUANTUM_VULNERABLE",
    migrationPriority: 70,
    classificationReasons: ["fixture"],
    relatedAssetIds: [],
  };
  return {
    kind: "pqc-migrate-discovery-inventory",
    schemaVersion: DISCOVERY_SCHEMA_VERSION,
    packageVersion: DISCOVERY_PACKAGE_VERSION,
    runId: "run-ex031",
    startedAt: "2026-01-01T00:00:00.000Z",
    finishedAt: "2026-01-01T00:00:02.000Z",
    scope: {
      scopeId: "scope-ex031",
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
    limitations: ["synthetic CBOM-EX-031 fixture"],
  };
}

describe("CBOM-EX-031 certificate identity Wire→DTO fidelity", () => {
  it("ingests subject/issuer/validity/serial from certificateProperties", () => {
    const inv = certInventory();
    const doc = discoveryInventoryToCbom(inv, { specVersion: "1.7" });
    const wire = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cert-ex031",
    );
    expect(wire?.cryptoProperties?.certificateProperties?.subjectName).toBe(
      "CN=ex031.lab",
    );
    expect(wire?.cryptoProperties?.certificateProperties?.issuerName).toBe(
      "CN=lab-ca",
    );
    expect(wire?.cryptoProperties?.certificateProperties?.serialNumber).toBe(
      "01:ab:cd",
    );

    const ingested = ingestCbom(doc);
    const dto = ingested.assets.find((a) => a.discoveryAssetId === "cert-ex031");
    expect(dto?.subjectName).toBe("CN=ex031.lab");
    expect(dto?.issuerName).toBe("CN=lab-ca");
    expect(dto?.notValidBefore).toBe("2026-01-01T00:00:00.000Z");
    expect(dto?.notValidAfter).toBe("2027-01-01T00:00:00.000Z");
    expect(dto?.certificateSerialNumber).toBe("01:ab:cd");
    expect(dto?.certificateFormat).toBeUndefined();

    const report = scoreDiscoveryCbomFieldFidelity(inv, { specVersion: "1.7" });
    expect(report.cycleId).toBe("CBOM-EX-031");
    expect(CBOM_FIELD_FIDELITY_CYCLE_ID).toBe("CBOM-EX-031");
    const axes = report.findings.filter(
      (f) =>
        f.assetId === "cert-ex031" &&
        (f.axis === "subjectName" ||
          f.axis === "issuerName" ||
          f.axis === "notValidBefore" ||
          f.axis === "notValidAfter" ||
          f.axis === "certificateFormat" ||
          f.axis === "certificateSerialNumber"),
    );
    expect(axes.length).toBe(6);
    expect(axes.every((f) => f.ok)).toBe(true);
    expect(report.ok).toBe(true);
  });

  it("does not invent certificate identity when wire omits certificateProperties fields", () => {
    const inv = certInventory();
    inv.assets[0]!.subject = undefined;
    inv.assets[0]!.issuer = undefined;
    inv.assets[0]!.validFrom = undefined;
    inv.assets[0]!.validTo = undefined;
    inv.assets[0]!.serialNumber = undefined;

    const doc = discoveryInventoryToCbom(inv, { specVersion: "1.7" });
    for (const c of doc.components ?? []) {
      if (c.cryptoProperties?.certificateProperties) {
        delete c.cryptoProperties.certificateProperties.subjectName;
        delete c.cryptoProperties.certificateProperties.issuerName;
        delete c.cryptoProperties.certificateProperties.notValidBefore;
        delete c.cryptoProperties.certificateProperties.notValidAfter;
        delete c.cryptoProperties.certificateProperties.serialNumber;
        delete c.cryptoProperties.certificateProperties.certificateFormat;
      }
    }

    const ingested = ingestCbom(doc);
    const dto = ingested.assets.find((a) => a.discoveryAssetId === "cert-ex031");
    expect(dto?.subjectName).toBeUndefined();
    expect(dto?.issuerName).toBeUndefined();
    expect(dto?.notValidBefore).toBeUndefined();
    expect(dto?.notValidAfter).toBeUndefined();
    expect(dto?.certificateFormat).toBeUndefined();
    expect(dto?.certificateSerialNumber).toBeUndefined();

    const report = scoreDiscoveryCbomFieldFidelity(inv, {
      document: doc,
      specVersion: "1.7",
    });
    const axes = report.findings.filter(
      (f) =>
        f.axis === "subjectName" ||
        f.axis === "issuerName" ||
        f.axis === "notValidBefore" ||
        f.axis === "notValidAfter" ||
        f.axis === "certificateFormat" ||
        f.axis === "certificateSerialNumber",
    );
    expect(axes.length).toBeGreaterThan(0);
    expect(axes.every((f) => f.ok)).toBe(true);
  });
});
