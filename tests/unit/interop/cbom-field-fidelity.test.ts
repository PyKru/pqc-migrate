/**
 * CBOM-EX-004 / CBOM-EX-006 — Inventory→wire→DTO field-fidelity scorer locks.
 */
import { describe, expect, it } from "vitest";
import {
  CBOM_CONFIDENCE_POLICY,
  CBOM_FIELD_FIDELITY_CYCLE_ID,
  discoveryInventoryToCbom,
  DISCOVERY_PACKAGE_VERSION,
  DISCOVERY_SCHEMA_VERSION,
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
    runId: partial.runId ?? "run-ex004",
    observedAt: partial.observedAt ?? "2026-01-01T00:00:00.000Z",
    scopeId: partial.scopeId ?? "scope-ex004",
    method: partial.method ?? "filesystem",
    observationKind: partial.observationKind ?? "DIRECTLY_OBSERVED",
    sourceReference: partial.sourceReference,
    contentFingerprint: partial.contentFingerprint ?? digest(4),
    confidence: partial.confidence ?? 0.8,
    confidenceBand: partial.confidenceBand ?? "direct-x509-parse",
    sharedProvenance: createLocalHarnessProvenance({
      id: `prov:${partial.collectorId}:ex004`,
      evidenceId: `ev:${partial.collectorId}:ex004`,
      digestHex: digest(11),
      producedBy: "cbom-ex-004-fixture",
      method: "unit",
      trustClass: "locally_reproducible",
    }),
  };
}

function inventoryFixture(): DiscoveryRunResult {
  const certId = "cert-ex004";
  const svcId = "svc-ex004";
  const fp = "cd".repeat(32);
  const cert: CryptographicAsset = {
    assetId: certId,
    assetType: "certificate",
    algorithm: "RSA-2048",
    signatureAlgorithm: "sha256WithRSAEncryption",
    roles: ["certificate-authentication"],
    subject: "CN=ex004",
    issuer: "CN=lab",
    fingerprintSha256: fp,
    discoverySources: ["certificates"],
    firstObservedAt: "2026-01-01T00:00:01.000Z",
    lastObservedAt: "2026-01-01T00:00:01.000Z",
    evidence: [
      makeEvidence({
        collectorId: "certificates",
        sourceReference: "file:///lab/ex004.pem",
      }),
    ],
    observationIds: ["obs-cert-0"],
    observationKind: "DIRECTLY_OBSERVED",
    quantumClassification: "QUANTUM_VULNERABLE",
    migrationPriority: 80,
    classificationReasons: ["fixture"],
    relatedAssetIds: [],
  };
  const service: CryptographicAsset = {
    assetId: svcId,
    assetType: "tls-endpoint",
    algorithm: "X25519",
    negotiatedKeyExchange: "X25519",
    negotiatedCipher: "TLS_AES_128_GCM_SHA256",
    protocol: "TLS",
    protocolVersion: "1.3",
    endpoint: "svc.ex004.example:443",
    roles: ["tls"],
    discoverySources: ["tls-endpoint"],
    firstObservedAt: "2026-01-01T00:00:02.000Z",
    lastObservedAt: "2026-01-01T00:00:02.000Z",
    evidence: [
      makeEvidence({
        collectorId: "tls-endpoint",
        sourceReference: "tls://svc.ex004.example:443",
        observedAt: "2026-01-01T00:00:02.000Z",
        confidence: 0.7,
        confidenceBand: "direct-tls-handshake",
        observationKind: "DIRECTLY_OBSERVED",
      }),
    ],
    observationIds: ["obs-svc-0"],
    observationKind: "DIRECTLY_OBSERVED",
    quantumClassification: "QUANTUM_VULNERABLE",
    migrationPriority: 70,
    classificationReasons: ["fixture"],
    relatedAssetIds: [certId],
  };
  return {
    kind: "pqc-migrate-discovery-inventory",
    schemaVersion: DISCOVERY_SCHEMA_VERSION,
    packageVersion: DISCOVERY_PACKAGE_VERSION,
    runId: "run-cbom-ex-004",
    startedAt: "2026-01-01T00:00:00.000Z",
    finishedAt: "2026-01-01T00:00:03.000Z",
    scope: {
      scopeId: "scope-cbom-ex-004",
      filesystemRoots: [],
      passiveTelemetryRoots: [],
      tlsEndpoints: [],
      maxFileBytes: 1_000_000,
      maxFiles: 100,
      maxDepth: 8,
      concurrency: 1,
      timeoutMs: 5_000,
      followSymlinks: false,
      includeCollectors: ["certificates", "tls-endpoint"],
      maxPassiveRecords: 0,
    },
    assets: [cert, service],
    failures: [],
    summary: {
      totalAssets: 2,
      byType: { certificate: 1, "tls-endpoint": 1 },
      quantumVulnerable: 2,
      quantumResistant: 0,
      inferredOnly: 0,
      collectorFailures: 0,
    },
    limitations: ["synthetic CBOM-EX-004 fixture"],
  };
}

describe("CBOM-EX-004/006 field fidelity", () => {
  it("scores Inventory→wire→DTO identity + relationship + EX-006 axes", () => {
    const inv = inventoryFixture();
    const report = scoreDiscoveryCbomFieldFidelity(inv);
    expect(report.cycleId).toBe(CBOM_FIELD_FIDELITY_CYCLE_ID);
    expect(report.cycleId).toBe("CBOM-EX-006");
    expect(report.scoredAssets).toBe(2);
    expect(report.findings.filter((f) => !f.ok)).toEqual([]);
    expect(report.ok).toBe(true);
  });

  it("typed ingest exposes discoveryAssetId / fingerprint / observation axes", () => {
    const inv = inventoryFixture();
    const doc = discoveryInventoryToCbom(inv);
    const ingested = ingestCbom(doc);
    const cert = ingested.assets.find((a) => a.discoveryAssetId === "cert-ex004");
    const svc = ingested.assets.find((a) => a.discoveryAssetId === "svc-ex004");
    expect(cert?.fingerprintSha256).toBe("cd".repeat(32));
    expect(cert?.observationKind).toBe("DIRECTLY_OBSERVED");
    expect(cert?.observationIds).toEqual(["obs-cert-0"]);
    expect(cert?.confidencePolicy).toBe(CBOM_CONFIDENCE_POLICY);
    expect(svc?.relatedDiscoveryAssetIds).toEqual(["cert-ex004"]);
    expect(svc?.dependsOnBomRefs).toContain("pqcmigrate:discovery:cert-ex004");
    expect(svc?.fingerprintSha256).toBeUndefined();
  });

  it("does not invent fingerprint when inventory lacks one", () => {
    const inv = inventoryFixture();
    inv.assets[0]!.fingerprintSha256 = undefined;
    const report = scoreDiscoveryCbomFieldFidelity(inv);
    const fpFindings = report.findings.filter(
      (f) => f.axis === "fingerprintSha256" && f.assetId === "cert-ex004",
    );
    expect(fpFindings.every((f) => f.ok)).toBe(true);
    expect(report.ok).toBe(true);
  });

  it("L-DEPENDS-ON-SCORE-SUBSET closed: discovery dependsOn bijection", () => {
    const inv = inventoryFixture();
    const report = scoreDiscoveryCbomFieldFidelity(inv);
    const depFindings = report.findings.filter(
      (f) => f.axis === "dependsOnBomRefs",
    );
    expect(depFindings).toHaveLength(2);
    expect(depFindings.every((f) => f.ok)).toBe(true);
  });

  it("emits cipherSuites only when protocol + negotiatedCipher present", () => {
    const inv = inventoryFixture();
    const doc = discoveryInventoryToCbom(inv);
    const svcWire = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:svc-ex004",
    );
    expect(svcWire?.cryptoProperties?.protocolProperties?.cipherSuites).toEqual([
      { name: "TLS_AES_128_GCM_SHA256" },
    ]);
    const ingested = ingestCbom(doc);
    const svc = ingested.assets.find((a) => a.discoveryAssetId === "svc-ex004");
    expect(svc?.cipherSuiteNames).toEqual(["TLS_AES_128_GCM_SHA256"]);

    inv.assets[1]!.negotiatedCipher = undefined;
    const report = scoreDiscoveryCbomFieldFidelity(inv);
    const cipherFindings = report.findings.filter(
      (f) => f.axis === "cipherSuiteNames" && f.assetId === "svc-ex004",
    );
    expect(cipherFindings.every((f) => f.ok)).toBe(true);
    const bare = discoveryInventoryToCbom(inv);
    const bareSvc = bare.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:svc-ex004",
    );
    expect(
      bareSvc?.cryptoProperties?.protocolProperties?.cipherSuites,
    ).toBeUndefined();
  });

  it("scores certificate signatureAlgorithm companion dependsOn", () => {
    const inv = inventoryFixture();
    const ingested = ingestCbom(discoveryInventoryToCbom(inv));
    const cert = ingested.assets.find((a) => a.discoveryAssetId === "cert-ex004");
    expect(cert?.dependsOnBomRefs?.some((r) => r.startsWith("pqcmigrate:alg:"))).toBe(
      true,
    );
    const report = scoreDiscoveryCbomFieldFidelity(inv);
    expect(
      report.findings
        .filter((f) => f.axis === "signatureAlgorithmDependsOn")
        .every((f) => f.ok),
    ).toBe(true);
  });
});
