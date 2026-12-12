/**
 * CBOM-EX-035 — algorithmMeaning / conflicts / certificateSignatureAlgorithm /
 * negotiatedCipher Wire→DTO fidelity (no invent).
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
    runId: partial.runId ?? "run-ex035",
    observedAt: partial.observedAt ?? "2026-01-01T00:00:00.000Z",
    scopeId: partial.scopeId ?? "scope-ex035",
    method: partial.method ?? "filesystem",
    observationKind: partial.observationKind ?? "DIRECTLY_OBSERVED",
    sourceReference: partial.sourceReference,
    contentFingerprint: partial.contentFingerprint ?? digest(4),
    confidence: partial.confidence ?? 0.8,
    confidenceBand: partial.confidenceBand ?? "direct-tls-handshake",
    sharedProvenance: createLocalHarnessProvenance({
      id: `prov:${partial.collectorId}:ex035`,
      evidenceId: `ev:${partial.collectorId}:ex035`,
      digestHex: digest(11),
      producedBy: "cbom-ex-035-fixture",
      method: "unit",
      trustClass: "locally_reproducible",
    }),
  };
}

function semanticInventory(): DiscoveryRunResult {
  const cert: CryptographicAsset = {
    assetId: "cert-ex035",
    assetType: "certificate",
    algorithm: "RSA-2048",
    signatureAlgorithm: "sha256WithRSAEncryption",
    roles: ["tls"],
    discoverySources: ["certificates"],
    firstObservedAt: "2026-01-01T00:00:01.000Z",
    lastObservedAt: "2026-01-01T00:00:01.000Z",
    evidence: [
      makeEvidence({
        collectorId: "certificates",
        sourceReference: "file://cert-ex035.pem",
      }),
    ],
    observationIds: ["obs-cert-035"],
    observationKind: "DIRECTLY_OBSERVED",
    quantumClassification: "QUANTUM_VULNERABLE",
    migrationPriority: 80,
    classificationReasons: ["fixture"],
    relatedAssetIds: [],
    conflicts: ["subject-mismatch", "weak-sig"],
    metadata: { algorithmMeaning: "classical-rsa-signature-auth" },
  };
  const svc: CryptographicAsset = {
    assetId: "svc-ex035",
    assetType: "tls-endpoint",
    algorithm: "X25519",
    negotiatedCipher: "TLS_AES_128_GCM_SHA256",
    protocol: "TLS",
    protocolVersion: "1.3",
    endpoint: "svc.ex035.example:443",
    roles: ["tls"],
    discoverySources: ["tls-endpoint"],
    firstObservedAt: "2026-01-01T00:00:02.000Z",
    lastObservedAt: "2026-01-01T00:00:02.000Z",
    evidence: [
      makeEvidence({
        collectorId: "tls-endpoint",
        sourceReference: "tls://svc.ex035.example:443",
      }),
    ],
    observationIds: ["obs-svc-035"],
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
    runId: "run-ex035",
    startedAt: "2026-01-01T00:00:00.000Z",
    finishedAt: "2026-01-01T00:00:03.000Z",
    scope: {
      scopeId: "scope-ex035",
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
    assets: [cert, svc],
    failures: [],
    summary: {
      totalAssets: 2,
      byType: { certificate: 1, "tls-endpoint": 1 },
      quantumVulnerable: 2,
      quantumResistant: 0,
      inferredOnly: 0,
      collectorFailures: 0,
    },
    limitations: ["synthetic CBOM-EX-035 fixture"],
  };
}

describe("CBOM-EX-035 semantic Wire→DTO fidelity", () => {
  it("advances cycle id to CBOM-EX-035", () => {
    expect(CBOM_FIELD_FIDELITY_CYCLE_ID).toBe("CBOM-EX-035");
  });

  it("scores algorithmMeaning / conflicts / certificateSignatureAlgorithm / negotiatedCipher", () => {
    const inventory = semanticInventory();
    const report = scoreDiscoveryCbomFieldFidelity(inventory);
    expect(report.ok).toBe(true);
    expect(report.cycleId).toBe("CBOM-EX-035");

    const axes = new Set(
      report.findings
        .filter((f) =>
          [
            "algorithmMeaning",
            "conflicts",
            "certificateSignatureAlgorithm",
            "negotiatedCipher",
          ].includes(f.axis),
        )
        .filter((f) => f.ok)
        .map((f) => f.axis),
    );
    expect(axes.has("algorithmMeaning")).toBe(true);
    expect(axes.has("conflicts")).toBe(true);
    expect(axes.has("certificateSignatureAlgorithm")).toBe(true);
    expect(axes.has("negotiatedCipher")).toBe(true);

    const doc = discoveryInventoryToCbom(inventory);
    const ingested = ingestCbom(doc);
    const cert = ingested.assets.find((a) => a.discoveryAssetId === "cert-ex035");
    const svc = ingested.assets.find((a) => a.discoveryAssetId === "svc-ex035");
    expect(cert?.algorithmMeaning).toBe("classical-rsa-signature-auth");
    expect(cert?.conflicts?.sort()).toEqual(["subject-mismatch", "weak-sig"]);
    expect(cert?.certificateSignatureAlgorithm).toBe(
      "sha256WithRSAEncryption",
    );
    expect(svc?.negotiatedCipher).toBe("TLS_AES_128_GCM_SHA256");
  });

  it("does not invent semantic fields when wire omits them", () => {
    const inventory = semanticInventory();
    inventory.assets = inventory.assets.map((a) => ({
      ...a,
      conflicts: undefined,
      metadata: undefined,
      signatureAlgorithm: undefined,
      negotiatedCipher: undefined,
    }));
    const report = scoreDiscoveryCbomFieldFidelity(inventory);
    expect(report.ok).toBe(true);
    const semantic = report.findings.filter((f) =>
      [
        "algorithmMeaning",
        "conflicts",
        "certificateSignatureAlgorithm",
        "negotiatedCipher",
      ].includes(f.axis),
    );
    expect(semantic.every((f) => f.ok)).toBe(true);
    expect(
      semantic.every((f) => /must not invent/i.test(f.detail)),
    ).toBe(true);
  });
});
