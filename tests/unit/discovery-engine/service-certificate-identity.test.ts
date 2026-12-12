/**
 * E2E-EXP-02 — certificate fingerprint must not collapse distinct TLS services.
 */
import { describe, expect, it } from "vitest";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  computeAssetId,
  computeCertificateAssetId,
  deduplicateAssets,
  discoveryInventoryToCbom,
  runDiscovery,
} from "../../../discovery";

const SHARED_FP =
  "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc";

describe("E2E-EXP-02 service vs certificate identity", () => {
  it("Scenario A — shared certificate yields two service ids + one certificate id", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "e2e-exp-02-share-"));
    const lines = [
      {
        uid: "Ca",
        version: "TLSv13",
        cipher: "TLS_AES_128_GCM_SHA256",
        curve: "X25519",
        server_name: "svc-a.example",
        established: true,
        server_key_alg: "rsaEncryption",
        cert_chain_fps: SHARED_FP,
        "id.resp_h": "10.1.0.1",
        "id.resp_p": 443,
        ts: "1717200000.1",
      },
      {
        uid: "Cb",
        version: "TLSv13",
        cipher: "TLS_AES_128_GCM_SHA256",
        curve: "X25519MLKEM768",
        server_name: "svc-b.example",
        established: true,
        server_key_alg: "rsaEncryption",
        cert_chain_fps: SHARED_FP,
        "id.resp_h": "10.1.0.2",
        "id.resp_p": 443,
        ts: "1717200001.1",
      },
    ];
    writeFileSync(
      path.join(dir, "ssl.log"),
      lines.map((r) => JSON.stringify(r)).join("\n") + "\n",
    );

    const inv = await runDiscovery({
      filesystemRoots: [],
      passiveTelemetryRoots: [dir],
      includeCollectors: ["passive-network"],
    });

    const services = inv.assets.filter((a) => a.assetType === "tls-endpoint");
    const certs = inv.assets.filter((a) => a.assetType === "certificate");
    expect(services.length).toBe(2);
    expect(new Set(services.map((s) => s.assetId)).size).toBe(2);
    expect(certs.length).toBeGreaterThanOrEqual(1);
    const certId = computeCertificateAssetId(SHARED_FP, "unknown");
    expect(certs.some((c) => c.assetId === certId)).toBe(true);
    for (const s of services) {
      expect(s.relatedAssetIds).toContain(certId);
      expect(s.fingerprintSha256).toBe(SHARED_FP);
    }

    // CBOM-EX-002: inventory associations survive bridge as evidence-backed dependsOn.
    const cbom = discoveryInventoryToCbom(inv);
    const certBom = `pqcmigrate:discovery:${certId}`;
    for (const s of services) {
      const dep = cbom.dependencies?.find(
        (d) => d.ref === `pqcmigrate:discovery:${s.assetId}`,
      );
      expect(dep?.dependsOn, s.assetId).toContain(certBom);
      const comp = cbom.components.find(
        (c) => c["bom-ref"] === `pqcmigrate:discovery:${s.assetId}`,
      );
      expect(
        comp?.properties?.find((p) => p.name === "pqcmigrate:relatedAssetIds")
          ?.value,
      ).toContain(certId);
    }
  });

  it("Scenario B — certificate rotation preserves service identity", () => {
    const endpoint = "rotate.example:443";
    const env = "production";
    const id1 = computeAssetId({
      assetType: "tls-endpoint",
      endpoint,
      environment: env,
      fingerprintSha256: "aa".repeat(32),
    });
    const id2 = computeAssetId({
      assetType: "tls-endpoint",
      endpoint,
      environment: env,
      fingerprintSha256: "bb".repeat(32),
    });
    expect(id1).toBe(id2);

    const assets = deduplicateAssets(
      [
        {
          observationId: "o1",
          provisionalId: "p1",
          asset: {
            assetType: "tls-endpoint",
            endpoint,
            environment: env,
            fingerprintSha256: "aa".repeat(32),
            algorithm: "X25519",
            negotiatedKeyExchange: "X25519",
            roles: ["tls"],
            discoverySources: ["passive-network:zeek"],
            observationKind: "PARSED_FROM_TELEMETRY",
            quantumClassification: "QUANTUM_VULNERABLE",
            migrationPriority: 70,
            classificationReasons: [],
            evidence: [],
            relatedAssetIds: [computeCertificateAssetId("aa".repeat(32), env)],
          },
        },
        {
          observationId: "o2",
          provisionalId: "p2",
          asset: {
            assetType: "tls-endpoint",
            endpoint,
            environment: env,
            fingerprintSha256: "bb".repeat(32),
            algorithm: "X25519",
            negotiatedKeyExchange: "X25519",
            roles: ["tls"],
            discoverySources: ["passive-network:zeek"],
            observationKind: "PARSED_FROM_TELEMETRY",
            quantumClassification: "QUANTUM_VULNERABLE",
            migrationPriority: 70,
            classificationReasons: [],
            evidence: [],
            relatedAssetIds: [computeCertificateAssetId("bb".repeat(32), env)],
          },
        },
      ],
      "2026-06-01T00:00:00.000Z",
    );
    expect(assets).toHaveLength(1);
    expect(assets[0]!.assetId).toBe(id1);
    expect(assets[0]!.relatedAssetIds.length).toBe(2);
    expect(assets[0]!.conflicts?.some((c) => c.includes("fingerprintSha256"))).toBe(
      true,
    );
  });

  it("Scenario D — same IP different ports stay distinct", () => {
    const a = computeAssetId({
      assetType: "tls-endpoint",
      endpoint: "10.0.0.9:443",
      environment: "production",
      fingerprintSha256: SHARED_FP,
    });
    const b = computeAssetId({
      assetType: "tls-endpoint",
      endpoint: "10.0.0.9:8443",
      environment: "production",
      fingerprintSha256: SHARED_FP,
    });
    expect(a).not.toBe(b);
  });

  it("Scenario E — same hostname different environments stay distinct", () => {
    const staging = computeAssetId({
      assetType: "tls-endpoint",
      endpoint: "app.example:443",
      environment: "staging",
      fingerprintSha256: SHARED_FP,
    });
    const prod = computeAssetId({
      assetType: "tls-endpoint",
      endpoint: "app.example:443",
      environment: "production",
      fingerprintSha256: SHARED_FP,
    });
    expect(staging).not.toBe(prod);
  });

  it("certificate asset type still dedupes by fingerprint", () => {
    const id = computeAssetId({
      assetType: "certificate",
      fingerprintSha256: SHARED_FP,
      environment: "unknown",
    });
    expect(id).toBe(computeCertificateAssetId(SHARED_FP, "unknown"));
    const assets = deduplicateAssets(
      [
        {
          observationId: "c1",
          provisionalId: "1",
          asset: {
            assetType: "certificate",
            fingerprintSha256: SHARED_FP,
            algorithm: "RSA",
            roles: ["certificate-authentication"],
            discoverySources: ["certificates"],
            observationKind: "DIRECTLY_OBSERVED",
            quantumClassification: "QUANTUM_VULNERABLE",
            migrationPriority: 80,
            classificationReasons: [],
            evidence: [],
          },
        },
        {
          observationId: "c2",
          provisionalId: "2",
          asset: {
            assetType: "certificate",
            fingerprintSha256: SHARED_FP,
            algorithm: "RSA",
            roles: ["certificate-authentication"],
            discoverySources: ["passive-network:zeek"],
            observationKind: "PARSED_FROM_TELEMETRY",
            quantumClassification: "QUANTUM_VULNERABLE",
            migrationPriority: 50,
            classificationReasons: [],
            evidence: [],
          },
        },
      ],
      "2026-01-01T00:00:00.000Z",
    );
    expect(assets).toHaveLength(1);
    expect(assets[0]!.observationIds).toEqual(["c1", "c2"]);
  });
});
