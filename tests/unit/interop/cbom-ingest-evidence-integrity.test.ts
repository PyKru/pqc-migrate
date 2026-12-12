/**
 * CBOM-EX-002 — Wire→DTO evidence integrity (relationships + COLLECT-05 slots).
 */
import { describe, expect, it } from "vitest";
import {
  CBOM_CONFIDENCE_POLICY,
  discoveryInventoryToCbom,
  DISCOVERY_PACKAGE_VERSION,
  DISCOVERY_SCHEMA_VERSION,
} from "../../../discovery";
import type {
  CryptographicAsset,
  DiscoveryEvidence,
  DiscoveryRunResult,
} from "../../../capabilities/discovery/types";
import { createLocalHarnessProvenance } from "../../../shared/domain/evidence";
import {
  ingestCbom,
  parseCollect05EvidenceSlots,
  parseRelatedDiscoveryAssetIds,
} from "../../../core/interop/cbom/ingest";
import { validateCbomDocument } from "../../../core/interop/cbom/validate";

function digest(n: number): string {
  return n.toString(16).padStart(2, "0").repeat(32);
}

function makeEvidence(
  partial: Partial<DiscoveryEvidence> &
    Pick<DiscoveryEvidence, "collectorId" | "sourceReference">,
): DiscoveryEvidence {
  const base: DiscoveryEvidence = {
    collectorId: partial.collectorId,
    collectorVersion: partial.collectorVersion ?? "0.1.0",
    runId: partial.runId ?? "run-ex002",
    observedAt: partial.observedAt ?? "2026-01-01T00:00:00.000Z",
    scopeId: partial.scopeId ?? "scope-ex002",
    method: partial.method ?? "filesystem",
    observationKind: partial.observationKind ?? "DIRECTLY_OBSERVED",
    sourceReference: partial.sourceReference,
    contentFingerprint: partial.contentFingerprint ?? digest(3),
    confidence: partial.confidence ?? 0.5,
    confidenceBand: partial.confidenceBand ?? "direct-x509-parse",
  };
  return {
    ...base,
    sharedProvenance: createLocalHarnessProvenance({
      id: `prov:${partial.collectorId}:ex002`,
      evidenceId: `ev:${partial.collectorId}:ex002`,
      digestHex: digest(9),
      producedBy: "cbom-ex-002-fixture",
      method: "unit",
      trustClass: "locally_reproducible",
    }),
  };
}

function inventoryFixture(): DiscoveryRunResult {
  const certId = "cert-asset-ex002";
  const svcId = "svc-asset-ex002";
  const certEvidence = [
    makeEvidence({
      collectorId: "certificates",
      sourceReference: "file:///lab/cert.pem",
      observedAt: "2026-01-01T00:00:01.000Z",
      confidence: 0.9,
    }),
    makeEvidence({
      collectorId: "pkcs12",
      sourceReference: "file:///lab/bag.p12",
      observedAt: "2026-01-01T00:00:02.000Z",
      confidence: 0.4,
    }),
  ];
  const cert: CryptographicAsset = {
    assetId: certId,
    assetType: "certificate",
    algorithm: "RSA-2048",
    signatureAlgorithm: "sha256WithRSAEncryption",
    roles: ["certificate-authentication"],
    subject: "CN=ex002",
    issuer: "CN=lab",
    fingerprintSha256: "ab".repeat(32),
    discoverySources: ["certificates", "pkcs12"],
    firstObservedAt: "2026-01-01T00:00:01.000Z",
    lastObservedAt: "2026-01-01T00:00:02.000Z",
    evidence: certEvidence,
    observationIds: ["obs-c0", "obs-c1"],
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
    endpoint: "svc.ex002.example:443",
    roles: ["tls"],
    discoverySources: ["passive-network"],
    firstObservedAt: "2026-01-01T00:00:03.000Z",
    lastObservedAt: "2026-01-01T00:00:03.000Z",
    evidence: [
      makeEvidence({
        collectorId: "passive-network",
        sourceReference: "file:///lab/ssl.log",
        observedAt: "2026-01-01T00:00:03.000Z",
        confidence: 0.7,
        confidenceBand: "telemetry-handshake",
      }),
    ],
    observationIds: ["obs-s0"],
    observationKind: "PARSED_FROM_TELEMETRY",
    quantumClassification: "QUANTUM_VULNERABLE",
    migrationPriority: 70,
    classificationReasons: ["fixture"],
    relatedAssetIds: [certId],
  };
  return {
    kind: "pqc-migrate-discovery-inventory",
    schemaVersion: DISCOVERY_SCHEMA_VERSION,
    packageVersion: DISCOVERY_PACKAGE_VERSION,
    runId: "run-cbom-ex-002",
    startedAt: "2026-01-01T00:00:00.000Z",
    finishedAt: "2026-01-01T00:00:04.000Z",
    scope: {
      scopeId: "scope-cbom-ex-002",
      filesystemRoots: [],
      passiveTelemetryRoots: [],
      tlsEndpoints: [],
      maxFileBytes: 1_000_000,
      maxFiles: 100,
      maxDepth: 8,
      concurrency: 1,
      timeoutMs: 5_000,
      followSymlinks: false,
      includeCollectors: ["certificates", "pkcs12", "passive-network"],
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
    limitations: ["synthetic CBOM-EX-002 fixture"],
  };
}

describe("CBOM-EX-002 evidence integrity Wire→DTO", () => {
  it("parses relatedAssetIds helpers without inventing empty", () => {
    expect(parseRelatedDiscoveryAssetIds(undefined)).toBeUndefined();
    expect(parseRelatedDiscoveryAssetIds("")).toBeUndefined();
    expect(parseRelatedDiscoveryAssetIds("b,a,a")).toEqual(["a", "b"]);
  });

  it("B→wire→ingest preserves COLLECT-05 slots + evidence-backed dependsOn", () => {
    const inv = inventoryFixture();
    const doc = discoveryInventoryToCbom(inv);
    expect(validateCbomDocument(doc).ok).toBe(true);

    const svcBom = `pqcmigrate:discovery:svc-asset-ex002`;
    const certBom = `pqcmigrate:discovery:cert-asset-ex002`;
    const svcComp = doc.components.find((c) => c["bom-ref"] === svcBom);
    expect(svcComp?.properties?.some((p) => p.name === "pqcmigrate:relatedAssetIds")).toBe(
      true,
    );
    expect(
      svcComp?.properties?.find((p) => p.name === "pqcmigrate:relatedAssetIds")?.value,
    ).toBe("cert-asset-ex002");

    const dep = doc.dependencies?.find((d) => d.ref === svcBom);
    expect(dep?.dependsOn).toContain(certBom);

    const ingested = ingestCbom(doc);
    expect(ingested.ok).toBe(true);

    const svc = ingested.assets.find((a) => a.bomRef === svcBom);
    const cert = ingested.assets.find((a) => a.bomRef === certBom);
    expect(svc?.dependsOnBomRefs).toContain(certBom);
    expect(svc?.relatedDiscoveryAssetIds).toEqual(["cert-asset-ex002"]);
    expect(svc?.confidencePolicy).toBe(CBOM_CONFIDENCE_POLICY);
    expect(svc?.confidence).toBe("unverified");
    expect(svc?.evidenceSlots?.length).toBe(1);

    expect(cert?.confidencePolicy).toBe(CBOM_CONFIDENCE_POLICY);
    expect(cert?.confidence).toBe("unverified");
    expect(cert?.evidenceSlots?.length).toBe(2);
    const confidences = (cert?.evidenceSlots ?? []).map((s) => s.confidence);
    expect(confidences).toContain("0.9");
    expect(confidences).toContain("0.4");
    expect(cert?.evidenceSlots?.every((s) => s.sharedEvidenceDigestSha256)).toBe(
      true,
    );
    // No asset-level max collapse of per-evidence confidence.
    expect(cert?.properties.some((p) => p.name === "pqcmigrate:confidence")).toBe(
      false,
    );

    // CBOM-EX-004 identity enrichments (typed Wire→DTO).
    expect(cert?.discoveryAssetId).toBe("cert-asset-ex002");
    expect(svc?.discoveryAssetId).toBe("svc-asset-ex002");
    expect(cert?.observationKind).toBeDefined();
    expect(cert?.observationIds?.length).toBeGreaterThan(0);
  });

  it("does not invent dependsOn when document has no dependencies edges", () => {
    const inv = inventoryFixture();
    const doc = discoveryInventoryToCbom(inv);
    const stripped = { ...doc, dependencies: undefined };
    const ingested = ingestCbom(stripped);
    expect(ingested.ok).toBe(true);
    const svc = ingested.assets.find(
      (a) => a.bomRef === "pqcmigrate:discovery:svc-asset-ex002",
    );
    expect(svc?.dependsOnBomRefs).toBeUndefined();
    // related ids still recoverable from namespaced prop when present
    expect(svc?.relatedDiscoveryAssetIds).toEqual(["cert-asset-ex002"]);
  });

  it("parseCollect05EvidenceSlots is index-stable and empty-safe", () => {
    expect(parseCollect05EvidenceSlots(undefined)).toBeUndefined();
    expect(parseCollect05EvidenceSlots([])).toBeUndefined();
    const slots = parseCollect05EvidenceSlots([
      { name: "pqcmigrate:evidence.1.collectorId", value: "b" },
      { name: "pqcmigrate:evidence.0.collectorId", value: "a" },
      { name: "pqcmigrate:evidence.0.bridged", value: "false" },
    ]);
    expect(slots?.map((s) => s.index)).toEqual([0, 1]);
    expect(slots?.[0]?.bridged).toBe(false);
  });
});
