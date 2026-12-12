/**
 * CBOM-EX-032 — TLS handshake companions + discoverySources Wire→DTO fidelity.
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
    runId: partial.runId ?? "run-ex032",
    observedAt: partial.observedAt ?? "2026-01-01T00:00:00.000Z",
    scopeId: partial.scopeId ?? "scope-ex032",
    method: partial.method ?? "filesystem",
    observationKind: partial.observationKind ?? "DIRECTLY_OBSERVED",
    sourceReference: partial.sourceReference,
    contentFingerprint: partial.contentFingerprint ?? digest(4),
    confidence: partial.confidence ?? 0.8,
    confidenceBand: partial.confidenceBand ?? "direct-tls-handshake",
    sharedProvenance: createLocalHarnessProvenance({
      id: `prov:${partial.collectorId}:ex032`,
      evidenceId: `ev:${partial.collectorId}:ex032`,
      digestHex: digest(11),
      producedBy: "cbom-ex-032-fixture",
      method: "unit",
      trustClass: "locally_reproducible",
    }),
  };
}

function tlsInventory(): DiscoveryRunResult {
  const svc: CryptographicAsset = {
    assetId: "svc-ex032",
    assetType: "tls-endpoint",
    algorithm: "X25519",
    negotiatedKeyExchange: "X25519",
    negotiatedCipher: "TLS_AES_128_GCM_SHA256",
    protocol: "TLS",
    protocolVersion: "1.3",
    endpoint: "svc.ex032.example:443",
    roles: ["tls"],
    offeredKeyExchangeGroups: ["x25519", "secp256r1"],
    certificatePublicKeyAlgorithm: "RSA-2048",
    negotiatedSignatureScheme: "rsa_pss_rsae_sha256",
    handshakeCompleteness: "established",
    discoverySources: ["tls-endpoint"],
    firstObservedAt: "2026-01-01T00:00:02.000Z",
    lastObservedAt: "2026-01-01T00:00:02.000Z",
    evidence: [
      makeEvidence({
        collectorId: "tls-endpoint",
        sourceReference: "tls://svc.ex032.example:443",
      }),
    ],
    observationIds: ["obs-svc-032"],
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
    runId: "run-ex032",
    startedAt: "2026-01-01T00:00:00.000Z",
    finishedAt: "2026-01-01T00:00:03.000Z",
    scope: {
      scopeId: "scope-ex032",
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
    assets: [svc],
    failures: [],
    summary: {
      totalAssets: 1,
      byType: { "tls-endpoint": 1 },
      quantumVulnerable: 1,
      quantumResistant: 0,
      inferredOnly: 0,
      collectorFailures: 0,
    },
    limitations: ["synthetic CBOM-EX-032 fixture"],
  };
}

describe("CBOM-EX-032 TLS handshake Wire→DTO fidelity", () => {
  it("ingests handshake companions + discoverySources from wire props", () => {
    const inv = tlsInventory();
    const doc = discoveryInventoryToCbom(inv, { specVersion: "1.7" });
    const ingested = ingestCbom(doc);
    const dto = ingested.assets.find((a) => a.discoveryAssetId === "svc-ex032");
    expect(dto?.offeredKeyExchangeGroups?.sort()).toEqual([
      "secp256r1",
      "x25519",
    ]);
    expect(dto?.negotiatedSignatureScheme).toBe("rsa_pss_rsae_sha256");
    expect(dto?.handshakeCompleteness).toBe("established");
    expect(dto?.certificatePublicKeyAlgorithm).toBe("RSA-2048");
    expect(dto?.discoverySources).toEqual(["tls-endpoint"]);

    const report = scoreDiscoveryCbomFieldFidelity(inv, { specVersion: "1.7" });
    expect(report.cycleId).toBe("CBOM-EX-032");
    expect(CBOM_FIELD_FIDELITY_CYCLE_ID).toBe("CBOM-EX-032");
    const axes = report.findings.filter(
      (f) =>
        f.assetId === "svc-ex032" &&
        (f.axis === "offeredKeyExchangeGroups" ||
          f.axis === "negotiatedSignatureScheme" ||
          f.axis === "handshakeCompleteness" ||
          f.axis === "certificatePublicKeyAlgorithm" ||
          f.axis === "discoverySources"),
    );
    expect(axes.length).toBe(5);
    expect(axes.every((f) => f.ok)).toBe(true);
    expect(report.ok).toBe(true);
  });

  it("does not invent TLS handshake props when wire omits them", () => {
    const inv = tlsInventory();
    inv.assets[0]!.offeredKeyExchangeGroups = undefined;
    inv.assets[0]!.negotiatedSignatureScheme = undefined;
    inv.assets[0]!.handshakeCompleteness = undefined;
    inv.assets[0]!.certificatePublicKeyAlgorithm = undefined;

    const doc = discoveryInventoryToCbom(inv, { specVersion: "1.7" });
    for (const c of doc.components ?? []) {
      c.properties = (c.properties ?? []).filter(
        (p) =>
          p.name !== "pqcmigrate:offeredKeyExchangeGroups" &&
          p.name !== "pqcmigrate:negotiatedSignatureScheme" &&
          p.name !== "pqcmigrate:handshakeCompleteness" &&
          p.name !== "pqcmigrate:certificatePublicKeyAlgorithm" &&
          p.name !== "pqcmigrate:publicKeyAlgorithm",
      );
    }

    const ingested = ingestCbom(doc);
    const dto = ingested.assets.find((a) => a.discoveryAssetId === "svc-ex032");
    expect(dto?.offeredKeyExchangeGroups).toBeUndefined();
    expect(dto?.negotiatedSignatureScheme).toBeUndefined();
    expect(dto?.handshakeCompleteness).toBeUndefined();
    expect(dto?.certificatePublicKeyAlgorithm).toBeUndefined();

    const report = scoreDiscoveryCbomFieldFidelity(inv, {
      document: doc,
      specVersion: "1.7",
    });
    const axes = report.findings.filter(
      (f) =>
        f.axis === "offeredKeyExchangeGroups" ||
        f.axis === "negotiatedSignatureScheme" ||
        f.axis === "handshakeCompleteness" ||
        f.axis === "certificatePublicKeyAlgorithm",
    );
    expect(axes.every((f) => f.ok)).toBe(true);
  });
});
