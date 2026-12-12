/**
 * CBOM-EX-004 / CBOM-EX-006 / CBOM-EX-015 / CBOM-EX-018 / CBOM-EX-020 /
 * CBOM-EX-025 / CBOM-EX-029 / CBOM-EX-031 — Inventory→wire→DTO field-fidelity.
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

describe("CBOM-EX-004/006/015/018/020/025/029/031 field fidelity", () => {
  it("scores Inventory→wire→DTO identity + relationship + EX-006/015/018/020/025/029/031 axes", () => {
    const inv = inventoryFixture();
    const report = scoreDiscoveryCbomFieldFidelity(inv);
    expect(report.cycleId).toBe(CBOM_FIELD_FIDELITY_CYCLE_ID);
    expect(report.cycleId).toBe("CBOM-EX-032");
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

  it("CBOM-EX-018: typed ingest exposes quantumClassification / migrationPriority / roles", () => {
    const inv = inventoryFixture();
    const ingested = ingestCbom(discoveryInventoryToCbom(inv));
    const cert = ingested.assets.find((a) => a.discoveryAssetId === "cert-ex004");
    expect(cert?.quantumClassification).toBe("QUANTUM_VULNERABLE");
    expect(cert?.migrationPriority).toBe(80);
    expect(cert?.roles).toEqual(["certificate-authentication"]);
    const report = scoreDiscoveryCbomFieldFidelity(inv);
    expect(
      report.findings
        .filter(
          (f) =>
            f.axis === "quantumClassification" ||
            f.axis === "migrationPriority" ||
            f.axis === "roles",
        )
        .every((f) => f.ok),
    ).toBe(true);
  });

  it("CBOM-EX-018: does not invent posture props when wire omits them", () => {
    const inv = inventoryFixture();
    const doc = discoveryInventoryToCbom(inv);
    for (const c of doc.components ?? []) {
      if (!c["bom-ref"]?.startsWith("pqcmigrate:discovery:")) continue;
      c.properties = (c.properties ?? []).filter(
        (p) =>
          p.name !== "pqcmigrate:quantumClassification" &&
          p.name !== "pqcmigrate:migrationPriority" &&
          p.name !== "pqcmigrate:roles",
      );
    }
    const ingested = ingestCbom(doc);
    const cert = ingested.assets.find((a) => a.discoveryAssetId === "cert-ex004");
    expect(cert?.quantumClassification).toBeUndefined();
    expect(cert?.migrationPriority).toBeUndefined();
    expect(cert?.roles).toBeUndefined();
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

  it("CBOM-EX-015: scores algorithmFamily / ellipticCurve / parameterSet Wire→DTO", () => {
    const inv = inventoryFixture();
    // ECC endpoint → registry ellipticCurve + family on wire; DTO must match.
    inv.assets[1]!.algorithm = "X25519";
    inv.assets[1]!.negotiatedKeyExchange = "X25519";
    // Leave Model B algorithmFamily unset so bridge maps from X25519 → ECDH / Curve25519.
    inv.assets[1]!.algorithmFamily = undefined;
    inv.assets[1]!.parameterSet = "X25519";

    const doc = discoveryInventoryToCbom(inv, { specVersion: "1.7" });
    const svcWire = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:svc-ex004",
    );
    const wireAp = svcWire?.cryptoProperties?.algorithmProperties;
    expect(wireAp?.algorithmFamily).toBeTruthy();
    expect(wireAp?.ellipticCurve ?? wireAp?.curve).toBeTruthy();
    expect(wireAp?.parameterSetIdentifier).toBe("X25519");

    const ingested = ingestCbom(doc);
    const svc = ingested.assets.find((a) => a.discoveryAssetId === "svc-ex004");
    expect(svc?.algorithmFamily).toBe(wireAp?.algorithmFamily);
    expect(svc?.ellipticCurve).toBe(wireAp?.ellipticCurve ?? wireAp?.curve);
    expect(svc?.parameterSet).toBe("X25519");

    const report = scoreDiscoveryCbomFieldFidelity(inv, { specVersion: "1.7" });
    expect(
      report.findings
        .filter(
          (f) =>
            f.assetId === "svc-ex004" &&
            (f.axis === "algorithmFamily" ||
              f.axis === "ellipticCurve" ||
              f.axis === "parameterSet"),
        )
        .every((f) => f.ok),
    ).toBe(true);
    expect(report.ok).toBe(true);
  });

  it("CBOM-EX-015: does not invent algorithmFamily/ellipticCurve/parameterSet when wire omits them", () => {
    const inv = inventoryFixture();
    // Strip algorithm so bridge omits algorithmProperties.
    inv.assets[0]!.algorithm = undefined;
    inv.assets[0]!.algorithmFamily = undefined;
    inv.assets[0]!.parameterSet = undefined;
    inv.assets[0]!.negotiatedKeyExchange = undefined;

    const doc = discoveryInventoryToCbom(inv, { specVersion: "1.7" });
    const certWire = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cert-ex004",
    );
    expect(certWire?.cryptoProperties?.algorithmProperties).toBeUndefined();

    const report = scoreDiscoveryCbomFieldFidelity(inv, { specVersion: "1.7" });
    const axes = report.findings.filter(
      (f) =>
        f.assetId === "cert-ex004" &&
        (f.axis === "algorithmFamily" ||
          f.axis === "ellipticCurve" ||
          f.axis === "parameterSet"),
    );
    expect(axes).toHaveLength(3);
    expect(axes.every((f) => f.ok)).toBe(true);
  });

  it("CBOM-EX-020: typed ingest + fidelity for algo env/platform/security/functions", () => {
    const inv = inventoryFixture();
    const doc = discoveryInventoryToCbom(inv, { specVersion: "1.7" });
    const certWire = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cert-ex004",
    );
    expect(certWire?.cryptoProperties?.algorithmProperties).toBeTruthy();
    certWire!.cryptoProperties!.algorithmProperties = {
      ...certWire!.cryptoProperties!.algorithmProperties!,
      executionEnvironment: "software-plain-ram",
      implementationPlatform: "generic",
      classicalSecurityLevel: 112,
      nistQuantumSecurityLevel: 1,
      cryptoFunctions: ["sign", "verify"],
    };

    const ingested = ingestCbom(doc);
    const cert = ingested.assets.find((a) => a.discoveryAssetId === "cert-ex004");
    expect(cert?.executionEnvironment).toBe("software-plain-ram");
    expect(cert?.implementationPlatform).toBe("generic");
    expect(cert?.classicalSecurityLevel).toBe(112);
    expect(cert?.nistQuantumSecurityLevel).toBe(1);
    expect(cert?.cryptoFunctions).toEqual(["sign", "verify"]);

    const report = scoreDiscoveryCbomFieldFidelity(inv, {
      specVersion: "1.7",
      document: doc,
    });
    expect(
      report.findings
        .filter(
          (f) =>
            f.assetId === "cert-ex004" &&
            (f.axis === "executionEnvironment" ||
              f.axis === "implementationPlatform" ||
              f.axis === "cryptoFunctions" ||
              f.axis === "classicalSecurityLevel" ||
              f.axis === "nistQuantumSecurityLevel"),
        )
        .every((f) => f.ok),
    ).toBe(true);
    expect(report.ok).toBe(true);
  });

  it("CBOM-EX-020: does not invent algo env/platform/security when wire omits them", () => {
    const inv = inventoryFixture();
    // Strip algorithm so bridge omits algorithmProperties entirely.
    inv.assets[0]!.algorithm = undefined;
    inv.assets[0]!.algorithmFamily = undefined;
    inv.assets[0]!.parameterSet = undefined;
    inv.assets[0]!.negotiatedKeyExchange = undefined;

    const doc = discoveryInventoryToCbom(inv, { specVersion: "1.7" });
    const certWire = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cert-ex004",
    );
    expect(certWire?.cryptoProperties?.algorithmProperties).toBeUndefined();

    const ingested = ingestCbom(doc);
    const cert = ingested.assets.find((a) => a.discoveryAssetId === "cert-ex004");
    expect(cert?.executionEnvironment).toBeUndefined();
    expect(cert?.implementationPlatform).toBeUndefined();
    expect(cert?.classicalSecurityLevel).toBeUndefined();
    expect(cert?.nistQuantumSecurityLevel).toBeUndefined();
    expect(cert?.cryptoFunctions).toBeUndefined();

    const report = scoreDiscoveryCbomFieldFidelity(inv, { specVersion: "1.7" });
    const axes = report.findings.filter(
      (f) =>
        f.assetId === "cert-ex004" &&
        (f.axis === "executionEnvironment" ||
          f.axis === "implementationPlatform" ||
          f.axis === "cryptoFunctions" ||
          f.axis === "classicalSecurityLevel" ||
          f.axis === "nistQuantumSecurityLevel"),
    );
    expect(axes).toHaveLength(5);
    expect(axes.every((f) => f.ok)).toBe(true);
  });

  it("CBOM-EX-025: typed ingest + fidelity for sourcePath and numeric keySize", () => {
    const inv = inventoryFixture();
    inv.assets[0]!.sourceLocation = "/lab/ex004.pem";
    inv.assets[0]!.parameterSet = "2048";
    inv.assets[0]!.algorithm = "RSA";

    const doc = discoveryInventoryToCbom(inv, { specVersion: "1.7" });
    const certWire = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cert-ex004",
    );
    expect(
      certWire?.properties?.some(
        (p) => p.name === "pqcmigrate:source-path" && p.value === "/lab/ex004.pem",
      ),
    ).toBe(true);
    expect(
      certWire?.cryptoProperties?.algorithmProperties?.parameterSetIdentifier,
    ).toBe("2048");

    const ingested = ingestCbom(doc);
    const cert = ingested.assets.find((a) => a.discoveryAssetId === "cert-ex004");
    expect(cert?.sourcePath).toBe("/lab/ex004.pem");
    expect(cert?.keySize).toBe(2048);

    const report = scoreDiscoveryCbomFieldFidelity(inv, { specVersion: "1.7" });
    expect(
      report.findings
        .filter(
          (f) =>
            f.assetId === "cert-ex004" &&
            (f.axis === "sourcePath" || f.axis === "keySize"),
        )
        .every((f) => f.ok),
    ).toBe(true);
    expect(report.ok).toBe(true);
  });

  it("CBOM-EX-025: does not invent sourcePath/keySize when wire omits them", () => {
    const inv = inventoryFixture();
    // Default fixture has no sourceLocation; parameterSetIdentifier is non-numeric (RSA-2048/X25519).
    const doc = discoveryInventoryToCbom(inv, { specVersion: "1.7" });
    for (const c of doc.components ?? []) {
      if (!c["bom-ref"]?.startsWith("pqcmigrate:discovery:")) continue;
      c.properties = (c.properties ?? []).filter(
        (p) => p.name !== "pqcmigrate:source-path",
      );
    }
    const ingested = ingestCbom(doc);
    for (const a of ingested.assets.filter((x) => x.discoveryAssetId)) {
      expect(a.sourcePath).toBeUndefined();
      // Non-numeric parameterSetIdentifier must not invent keySize.
      if (
        a.parameterSet !== undefined &&
        !Number.isFinite(Number(a.parameterSet))
      ) {
        expect(a.keySize).toBeUndefined();
      }
    }

    const report = scoreDiscoveryCbomFieldFidelity(inv, { specVersion: "1.7" });
    const axes = report.findings.filter(
      (f) => f.axis === "sourcePath" || f.axis === "keySize",
    );
    expect(axes.length).toBeGreaterThan(0);
    expect(axes.every((f) => f.ok)).toBe(true);
  });

  it("CBOM-EX-029: typed ingest + fidelity for detectionCategory and KEX props", () => {
    const inv = inventoryFixture();
    inv.assets[0]!.detectionCategory = "API_CALL_DETECTED";
    inv.assets[1]!.negotiatedKeyExchange = "X25519";
    inv.assets[1]!.selectedKeyExchangeGroup = "x25519";

    const doc = discoveryInventoryToCbom(inv, { specVersion: "1.7" });
    const certWire = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:cert-ex004",
    );
    const svcWire = doc.components?.find(
      (c) => c["bom-ref"] === "pqcmigrate:discovery:svc-ex004",
    );
    expect(
      certWire?.properties?.some(
        (p) =>
          p.name === "pqcmigrate:detectionCategory" &&
          p.value === "API_CALL_DETECTED",
      ),
    ).toBe(true);
    expect(
      svcWire?.properties?.some(
        (p) =>
          p.name === "pqcmigrate:negotiatedKeyExchange" && p.value === "X25519",
      ),
    ).toBe(true);
    expect(
      svcWire?.properties?.some(
        (p) =>
          p.name === "pqcmigrate:selectedKeyExchangeGroup" &&
          p.value === "x25519",
      ),
    ).toBe(true);

    const ingested = ingestCbom(doc);
    const cert = ingested.assets.find((a) => a.discoveryAssetId === "cert-ex004");
    const svc = ingested.assets.find((a) => a.discoveryAssetId === "svc-ex004");
    expect(cert?.detectionCategory).toBe("API_CALL_DETECTED");
    expect(svc?.negotiatedKeyExchange).toBe("X25519");
    expect(svc?.selectedKeyExchangeGroup).toBe("x25519");

    const report = scoreDiscoveryCbomFieldFidelity(inv, { specVersion: "1.7" });
    expect(report.cycleId).toBe("CBOM-EX-032");
    expect(
      report.findings
        .filter(
          (f) =>
            (f.assetId === "cert-ex004" && f.axis === "detectionCategory") ||
            (f.assetId === "svc-ex004" &&
              (f.axis === "negotiatedKeyExchange" ||
                f.axis === "selectedKeyExchangeGroup")),
        )
        .every((f) => f.ok),
    ).toBe(true);
    expect(report.ok).toBe(true);
  });

  it("CBOM-EX-029: does not invent detectionCategory/KEX when wire omits them", () => {
    const inv = inventoryFixture();
    inv.assets[0]!.detectionCategory = undefined;
    inv.assets[1]!.negotiatedKeyExchange = undefined;
    inv.assets[1]!.selectedKeyExchangeGroup = undefined;

    const doc = discoveryInventoryToCbom(inv, { specVersion: "1.7" });
    for (const c of doc.components ?? []) {
      if (!c["bom-ref"]?.startsWith("pqcmigrate:discovery:")) continue;
      c.properties = (c.properties ?? []).filter(
        (p) =>
          p.name !== "pqcmigrate:detectionCategory" &&
          p.name !== "pqcmigrate:negotiatedKeyExchange" &&
          p.name !== "pqcmigrate:selectedKeyExchangeGroup",
      );
    }
    const ingested = ingestCbom(doc);
    for (const a of ingested.assets.filter((x) => x.discoveryAssetId)) {
      expect(a.detectionCategory).toBeUndefined();
      expect(a.negotiatedKeyExchange).toBeUndefined();
      expect(a.selectedKeyExchangeGroup).toBeUndefined();
    }

    const report = scoreDiscoveryCbomFieldFidelity(inv, {
      document: doc,
      specVersion: "1.7",
    });
    const axes = report.findings.filter(
      (f) =>
        f.axis === "detectionCategory" ||
        f.axis === "negotiatedKeyExchange" ||
        f.axis === "selectedKeyExchangeGroup",
    );
    expect(axes.length).toBeGreaterThan(0);
    expect(axes.every((f) => f.ok)).toBe(true);
  });
});
