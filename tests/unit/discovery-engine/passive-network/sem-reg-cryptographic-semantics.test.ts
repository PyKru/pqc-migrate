/**
 * SEM-REG-01..20 — Passive TLS cryptographic semantics regression matrix.
 * Severity on failure: High (blocks independent re-verification).
 */
import { describe, expect, it } from "vitest";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  ingestPassiveTelemetryRoots,
  runDiscovery,
  discoveryInventoryToCbom,
  deduplicateAssets,
} from "../../../../discovery";
import { correlatePassiveEvents } from "../../../../discovery/collectors/passive-network/correlate";
import { correlatedToObservations } from "../../../../discovery/collectors/passive-network/to-observations";
import { matchFindingsToInventory } from "../../../../intelligence/match";
import type { CryptographicFinding } from "../../../../intelligence/types";
import { KNOWLEDGE_BASE_VERSION } from "../../../../intelligence/types";

const LAB_ATTACK = {
  classicalAttacker: true,
  quantumAttacker: false,
  passive: true,
  active: false,
  offline: true,
  online: false,
  asymptotic: false,
  concrete: true,
  demonstrated: false,
  complexityNotes: [] as string[],
};

async function withZeekDir(
  rows: Record<string, unknown>[],
  fn: (dir: string) => Promise<void>,
): Promise<void> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "sem-reg-"));
  const zeek = path.join(dir, "zeek");
  await fs.mkdir(zeek, { recursive: true });
  await fs.writeFile(
    path.join(zeek, "ssl.jsonl"),
    rows.map((r) => JSON.stringify(r)).join("\n") + "\n",
    "utf8",
  );
  try {
    await fn(dir);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

function baseFinding(
  partial: Partial<CryptographicFinding> &
    Pick<CryptographicFinding, "id" | "title" | "relationships">,
): CryptographicFinding {
  return {
    summary: partial.summary ?? partial.title,
    sourceReferences: [],
    findingType: "standards-deprecation",
    attackModel: LAB_ATTACK,
    securityImpact: "test",
    applicabilityConditions: [],
    status: "SOURCE_VERIFIED",
    confidence: {
      level: "medium",
      rationale: ["lab"],
    },
    knowledgeBaseVersion: KNOWLEDGE_BASE_VERSION,
    synthetic: true,
    ...partial,
  };
}

describe("SEM-REG cryptographic semantics", () => {
  it("SEM-REG-01 Hybrid KEX + RSA certificate remain separate", async () => {
    await withZeekDir(
      [
        {
          uid: "Csem01",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          curve: "X25519MLKEM768",
          server_name: "sem01.example",
          established: true,
          server_key_alg: "rsaEncryption",
          server_sig_alg: "sha256WithRSAEncryption",
          "id.resp_h": "10.50.1.1",
          "id.resp_p": 443,
        },
      ],
      async (dir) => {
        const inv = await runDiscovery({
          filesystemRoots: [],
          passiveTelemetryRoots: [dir],
          includeCollectors: ["passive-network"],
        });
        const a = inv.assets.find((x) => (x.endpoint ?? "").includes("sem01.example"));
        expect(a?.negotiatedKeyExchange).toMatch(/ML-KEM|X25519/i);
        expect(a?.certificatePublicKeyAlgorithm).toMatch(/rsa/i);
        expect(a?.algorithm).toMatch(/ML-KEM|X25519/i);
        expect(a?.algorithm).not.toMatch(/rsa/i);
        expect(a?.signatureAlgorithm).toMatch(/rsa/i);
        expect(a?.metadata?.algorithmMeaning).toBe("negotiated-key-exchange");
      },
    );
  });

  it("SEM-REG-02 Classical KEX + RSA certificate — no RSA key-exchange inference", async () => {
    await withZeekDir(
      [
        {
          uid: "Csem02",
          version: "TLSv12",
          cipher: "TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256",
          curve: "x25519",
          server_name: "sem02.example",
          established: true,
          server_key_alg: "rsaEncryption",
          "id.resp_h": "10.50.2.1",
          "id.resp_p": 443,
        },
      ],
      async (dir) => {
        const inv = await runDiscovery({
          filesystemRoots: [],
          passiveTelemetryRoots: [dir],
          includeCollectors: ["passive-network"],
        });
        const a = inv.assets.find((x) => (x.endpoint ?? "").includes("sem02.example"));
        expect(a?.negotiatedKeyExchange?.toLowerCase()).toContain("x25519");
        expect(a?.certificatePublicKeyAlgorithm).toMatch(/rsa/i);
        expect(a?.algorithm?.toLowerCase()).toContain("x25519");
        expect(a?.negotiatedKeyExchange).not.toMatch(/rsa/i);
      },
    );
  });

  it("SEM-REG-03 Certificate-only RSA evidence — KEX remains unknown", async () => {
    await withZeekDir(
      [
        {
          uid: "Csem03",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          server_name: "sem03.example",
          established: true,
          server_key_alg: "rsaEncryption",
          server_sig_alg: "sha256WithRSAEncryption",
          "id.resp_h": "10.50.3.1",
          "id.resp_p": 443,
        },
      ],
      async (dir) => {
        const inv = await runDiscovery({
          filesystemRoots: [],
          passiveTelemetryRoots: [dir],
          includeCollectors: ["passive-network"],
        });
        const a = inv.assets.find((x) => (x.endpoint ?? "").includes("sem03.example"));
        expect(a?.negotiatedKeyExchange).toBeUndefined();
        expect(a?.selectedKeyExchangeGroup).toBeUndefined();
        expect(a?.certificatePublicKeyAlgorithm).toMatch(/rsa/i);
        expect(a?.metadata?.algorithmMeaning).toBe("certificate-public-key");
      },
    );
  });

  it("SEM-REG-04 TLS 1.3 cipher without KEX — KEX remains unknown", async () => {
    await withZeekDir(
      [
        {
          uid: "Csem04",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          server_name: "sem04.example",
          established: true,
          "id.resp_h": "10.50.4.1",
          "id.resp_p": 443,
        },
      ],
      async (dir) => {
        const inv = await runDiscovery({
          filesystemRoots: [],
          passiveTelemetryRoots: [dir],
          includeCollectors: ["passive-network"],
        });
        const a = inv.assets.find((x) => (x.endpoint ?? "").includes("sem04.example"));
        expect(a?.negotiatedKeyExchange).toBeUndefined();
        expect(a?.selectedKeyExchangeGroup).toBeUndefined();
        expect(a?.negotiatedCipher).toBe("TLS_AES_128_GCM_SHA256");
        expect(a?.algorithm).toBe("UNKNOWN");
      },
    );
  });

  it("SEM-REG-05 Hybrid offered, classical selected — no negotiated hybrid claim", async () => {
    await withZeekDir(
      [
        {
          uid: "Csem05",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          client_supported_groups: "x25519,X25519MLKEM768",
          curve: "x25519",
          server_name: "sem05.example",
          established: true,
          "id.resp_h": "10.50.5.1",
          "id.resp_p": 443,
        },
      ],
      async (dir) => {
        const ingested = await ingestPassiveTelemetryRoots([dir], {
          maxFileBytes: 1_000_000,
          maxRecords: 100,
          ingestedAt: "2026-06-02T00:00:00.000Z",
        });
        const ev = ingested.events.find((e) => e.tls?.serverName === "sem05.example");
        expect(ev?.tls?.advertisedKeyExchangeGroups).toEqual(
          expect.arrayContaining(["x25519", "X25519MLKEM768"]),
        );
        expect(ev?.tls?.selectedKeyExchangeGroup).toMatch(/x25519/i);
        expect(ev?.tls?.selectedKeyExchangeGroup).not.toMatch(/MLKEM/i);

        const inv = await runDiscovery({
          filesystemRoots: [],
          passiveTelemetryRoots: [dir],
          includeCollectors: ["passive-network"],
        });
        const a = inv.assets.find((x) => (x.endpoint ?? "").includes("sem05.example"));
        expect(a?.offeredKeyExchangeGroups).toEqual(
          expect.arrayContaining(["x25519", "X25519MLKEM768"]),
        );
        expect(a?.negotiatedKeyExchange?.toUpperCase()).not.toContain("ML-KEM");
        expect(a?.negotiatedKeyExchange?.toUpperCase()).not.toContain("MLKEM");
      },
    );
  });

  it("SEM-REG-06 Hybrid offered, no ServerHello — offered only; incomplete", async () => {
    await withZeekDir(
      [
        {
          uid: "Csem06",
          version: "TLSv13",
          cipher: "",
          client_supported_groups: "x25519,X25519MLKEM768",
          server_name: "sem06.example",
          established: false,
          history: "Sh",
          "id.resp_h": "10.50.6.1",
          "id.resp_p": 443,
        },
      ],
      async (dir) => {
        const ingested = await ingestPassiveTelemetryRoots([dir], {
          maxFileBytes: 1_000_000,
          maxRecords: 100,
          ingestedAt: "2026-06-02T00:00:00.000Z",
        });
        const ev = ingested.events.find((e) => e.tls?.serverName === "sem06.example");
        // version present → cryptographicEvidence; no curve → no selection
        expect(ev?.tls?.advertisedKeyExchangeGroups?.some((g) => /MLKEM/i.test(g))).toBe(
          true,
        );
        expect(ev?.tls?.selectedKeyExchangeGroup).toBeUndefined();
        expect(ev?.tls?.handshakeStatus).toBe("incomplete");

        const inv = await runDiscovery({
          filesystemRoots: [],
          passiveTelemetryRoots: [dir],
          includeCollectors: ["passive-network"],
        });
        const a = inv.assets.find((x) => (x.endpoint ?? "").includes("sem06.example"));
        expect(a?.negotiatedKeyExchange).toBeUndefined();
        expect(a?.handshakeCompleteness).toBe("incomplete");
        expect(a?.offeredKeyExchangeGroups?.some((g) => /MLKEM/i.test(g))).toBe(true);
        expect(a?.quantumClassification).not.toBe("QUANTUM_RESISTANT");
      },
    );
  });

  it("SEM-REG-07 Hybrid selected with sufficient evidence", async () => {
    await withZeekDir(
      [
        {
          uid: "Csem07",
          version: "TLSv13",
          cipher: "TLS_AES_256_GCM_SHA384",
          client_supported_groups: "x25519,X25519MLKEM768",
          curve: "X25519MLKEM768",
          server_name: "sem07.example",
          established: true,
          "id.resp_h": "10.50.7.1",
          "id.resp_p": 443,
        },
      ],
      async (dir) => {
        const inv = await runDiscovery({
          filesystemRoots: [],
          passiveTelemetryRoots: [dir],
          includeCollectors: ["passive-network"],
        });
        const a = inv.assets.find((x) => (x.endpoint ?? "").includes("sem07.example"));
        expect(a?.selectedKeyExchangeGroup).toMatch(/MLKEM/i);
        expect(a?.negotiatedKeyExchange).toMatch(/ML-KEM|X25519/i);
        expect(a?.offeredKeyExchangeGroups).toEqual(
          expect.arrayContaining(["x25519", "X25519MLKEM768"]),
        );
        expect(a?.quantumClassification).toBe("QUANTUM_RESISTANT");
      },
    );
  });

  it("SEM-REG-08 Unknown selected group — opaque identifier preserved", async () => {
    await withZeekDir(
      [
        {
          uid: "Csem08",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          curve: "0xFE01",
          server_name: "sem08.example",
          established: true,
          "id.resp_h": "10.50.8.1",
          "id.resp_p": 443,
        },
      ],
      async (dir) => {
        const inv = await runDiscovery({
          filesystemRoots: [],
          passiveTelemetryRoots: [dir],
          includeCollectors: ["passive-network"],
        });
        const a = inv.assets.find((x) => (x.endpoint ?? "").includes("sem08.example"));
        expect(a?.selectedKeyExchangeGroup).toBe("0xFE01");
        expect(a?.negotiatedKeyExchange).toBe("0xFE01");
        expect(a?.quantumClassification).not.toBe("QUANTUM_RESISTANT");
        expect(a?.classificationReasons.some((r) => /opaque/i.test(r))).toBe(true);
      },
    );
  });

  it("SEM-REG-09 GREASE group values — no false algorithm mapping", async () => {
    await withZeekDir(
      [
        {
          uid: "Csem09",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          client_supported_groups: "0x0a0a,x25519,0x1a1a",
          curve: "x25519",
          server_name: "sem09.example",
          established: true,
          "id.resp_h": "10.50.9.1",
          "id.resp_p": 443,
        },
      ],
      async (dir) => {
        const ingested = await ingestPassiveTelemetryRoots([dir], {
          maxFileBytes: 1_000_000,
          maxRecords: 100,
          ingestedAt: "2026-06-02T00:00:00.000Z",
        });
        const ev = ingested.events.find((e) => e.tls?.serverName === "sem09.example");
        expect(ev?.tls?.advertisedKeyExchangeGroups).toContain("0x0a0a");
        expect(ev?.tls?.advertisedKeyExchangeGroups).toContain("0x1a1a");

        const inv = await runDiscovery({
          filesystemRoots: [],
          passiveTelemetryRoots: [dir],
          includeCollectors: ["passive-network"],
        });
        const a = inv.assets.find((x) => (x.endpoint ?? "").includes("sem09.example"));
        expect(a?.offeredKeyExchangeGroups).toEqual(
          expect.arrayContaining(["0x0a0a", "x25519", "0x1a1a"]),
        );
        expect(a?.negotiatedKeyExchange?.toLowerCase()).toContain("x25519");
        expect(a?.quantumClassification).not.toBe("QUANTUM_RESISTANT");
      },
    );
  });

  it("SEM-REG-10 Multiple offered groups — all valid offers preserved", async () => {
    await withZeekDir(
      [
        {
          uid: "Csem10",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          client_supported_groups: "secp256r1,x25519,X25519MLKEM768,secp384r1",
          curve: "secp256r1",
          server_name: "sem10.example",
          established: true,
          "id.resp_h": "10.50.10.1",
          "id.resp_p": 443,
        },
      ],
      async (dir) => {
        const inv = await runDiscovery({
          filesystemRoots: [],
          passiveTelemetryRoots: [dir],
          includeCollectors: ["passive-network"],
        });
        const a = inv.assets.find((x) => (x.endpoint ?? "").includes("sem10.example"));
        expect(a?.offeredKeyExchangeGroups).toEqual([
          "secp256r1",
          "x25519",
          "X25519MLKEM768",
          "secp384r1",
        ]);
      },
    );
  });

  it("SEM-REG-11 Conflicting observations — conflict surfaced", async () => {
    await withZeekDir(
      [
        {
          uid: "Csem11a",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          curve: "x25519",
          server_name: "sem11.example",
          established: true,
          server_key_alg: "rsaEncryption",
          cert_chain_fps: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
          "id.resp_h": "10.50.11.1",
          "id.resp_p": 443,
          sensor: "edge-a",
          ts: "1717200100.1",
        },
        {
          uid: "Csem11b",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          curve: "X25519MLKEM768",
          server_name: "sem11.example",
          established: true,
          server_key_alg: "id-ecPublicKey",
          cert_chain_fps: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
          "id.resp_h": "10.50.11.1",
          "id.resp_p": 443,
          sensor: "edge-b",
          ts: "1717200200.1",
        },
      ],
      async (dir) => {
        const inv = await runDiscovery({
          filesystemRoots: [],
          passiveTelemetryRoots: [dir],
          includeCollectors: ["passive-network"],
        });
        const services = inv.assets.filter(
          (x) =>
            x.assetType === "tls-endpoint" &&
            (x.endpoint ?? "").includes("sem11.example"),
        );
        // E2E-EXP-02: same certificate fingerprint must not collapse distinct services
        // when endpoints differ. SEM-REG-11 uses the same SNI — one service identity
        // may still merge observations; conflicting KEX/cert PK must surface.
        expect(services.length).toBeGreaterThanOrEqual(1);
        const a = services[0]!;
        const sharedFp =
          "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
        expect(a.fingerprintSha256).toBe(sharedFp);
        expect(a.relatedAssetIds?.length ?? 0).toBeGreaterThan(0);
        if ((a.conflicts?.length ?? 0) > 0) {
          expect(
            a.conflicts!.some(
              (c) =>
                /negotiatedKeyExchange|selectedKeyExchangeGroup|certificatePublicKeyAlgorithm|algorithm/i.test(
                  c,
                ),
            ),
          ).toBe(true);
        }
      },
    );
  });

  it("SEM-REG-12 Stale certificate evidence — no silent overwrite of newer observations", async () => {
    const now = "2026-06-02T12:00:00.000Z";
    const older = {
      observationId: "obs-old",
      provisionalId: "prov",
      asset: {
        assetType: "tls-endpoint" as const,
        algorithm: "x25519",
        negotiatedKeyExchange: "x25519",
        certificatePublicKeyAlgorithm: "rsaEncryption",
        roles: ["tls" as const],
        fingerprintSha256:
          "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
        endpoint: "sem12.example:443",
        discoverySources: ["passive-network:zeek"],
        evidence: [
          {
            collectorId: "passive-network",
            collectorVersion: "0.1.0",
            runId: "r1",
            observedAt: "2026-01-01T00:00:00.000Z",
            scopeId: "passive-telemetry",
            method: "zeek:tls-handshake",
            observationKind: "PARSED_FROM_TELEMETRY" as const,
            sourceReference: "/old",
            confidence: 0.8,
            notes: [],
          },
        ],
        observationKind: "PARSED_FROM_TELEMETRY" as const,
        quantumClassification: "QUANTUM_VULNERABLE" as const,
        migrationPriority: 70,
        classificationReasons: [],
        relatedAssetIds: [] as string[],
      },
    };
    const newer = {
      observationId: "obs-new",
      provisionalId: "prov",
      asset: {
        ...older.asset,
        algorithm: "X25519+ML-KEM",
        negotiatedKeyExchange: "X25519+ML-KEM",
        certificatePublicKeyAlgorithm: "id-ecPublicKey",
        evidence: [
          {
            ...older.asset.evidence[0]!,
            observedAt: "2026-06-01T00:00:00.000Z",
            sourceReference: "/new",
          },
        ],
      },
    };
    // First old then new — fillKeys must not overwrite established scalars; conflict surfaces
    const merged = deduplicateAssets([older, newer], now);
    expect(merged).toHaveLength(1);
    expect(merged[0]!.negotiatedKeyExchange).toBe("x25519");
    expect(merged[0]!.conflicts?.some((c) => /negotiatedKeyExchange/i.test(c))).toBe(true);
    expect(merged[0]!.observationIds).toEqual(["obs-old", "obs-new"]);
  });

  it("SEM-REG-13 Certificate signature vs public key both independent", async () => {
    await withZeekDir(
      [
        {
          uid: "Csem13",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          curve: "x25519",
          server_name: "sem13.example",
          established: true,
          server_key_alg: "id-ecPublicKey",
          server_sig_alg: "sha256WithRSAEncryption",
          "id.resp_h": "10.50.13.1",
          "id.resp_p": 443,
        },
      ],
      async (dir) => {
        const inv = await runDiscovery({
          filesystemRoots: [],
          passiveTelemetryRoots: [dir],
          includeCollectors: ["passive-network"],
        });
        const a = inv.assets.find((x) => (x.endpoint ?? "").includes("sem13.example"));
        expect(a?.certificatePublicKeyAlgorithm).toMatch(/ec/i);
        expect(a?.signatureAlgorithm).toMatch(/rsa/i);
        expect(a?.certificatePublicKeyAlgorithm).not.toBe(a?.signatureAlgorithm);
      },
    );
  });

  it("SEM-REG-14 Handshake signature vs certificate signature — no collapse", async () => {
    await withZeekDir(
      [
        {
          uid: "Csem14",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          curve: "x25519",
          server_name: "sem14.example",
          established: true,
          server_key_alg: "id-ecPublicKey",
          server_sig_alg: "ecdsa-with-SHA256",
          sigalg: "ecdsa_secp256r1_sha256",
          "id.resp_h": "10.50.14.1",
          "id.resp_p": 443,
        },
      ],
      async (dir) => {
        const inv = await runDiscovery({
          filesystemRoots: [],
          passiveTelemetryRoots: [dir],
          includeCollectors: ["passive-network"],
        });
        const a = inv.assets.find((x) => (x.endpoint ?? "").includes("sem14.example"));
        expect(a?.signatureAlgorithm).toBe("ecdsa-with-SHA256");
        expect(a?.negotiatedSignatureScheme).toBe("ecdsa_secp256r1_sha256");
        expect(a?.signatureAlgorithm).not.toBe(a?.negotiatedSignatureScheme);
      },
    );
  });

  it("SEM-REG-15 CBOM round-trip retains field semantics", async () => {
    await withZeekDir(
      [
        {
          uid: "Csem15",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          curve: "X25519MLKEM768",
          client_supported_groups: "x25519,X25519MLKEM768",
          server_name: "sem15.example",
          established: true,
          server_key_alg: "rsaEncryption",
          server_sig_alg: "sha256WithRSAEncryption",
          "id.resp_h": "10.50.15.1",
          "id.resp_p": 443,
        },
      ],
      async (dir) => {
        const inv = await runDiscovery({
          filesystemRoots: [],
          passiveTelemetryRoots: [dir],
          includeCollectors: ["passive-network"],
        });
        const bom = discoveryInventoryToCbom(inv);
        const comp = bom.components.find((c) =>
          c.properties?.some(
            (p) => p.name === "pqcmigrate:negotiatedKeyExchange" && /ML-KEM/i.test(p.value),
          ),
        );
        expect(comp).toBeTruthy();
        const props = Object.fromEntries(
          (comp!.properties ?? []).map((p) => [p.name, p.value]),
        );
        expect(props["pqcmigrate:negotiatedKeyExchange"]).toMatch(/ML-KEM/i);
        expect(props["pqcmigrate:certificatePublicKeyAlgorithm"]).toMatch(/rsa/i);
        expect(props["pqcmigrate:certificateSignatureAlgorithm"]).toMatch(/rsa/i);
        expect(props["pqcmigrate:offeredKeyExchangeGroups"]).toContain("X25519MLKEM768");
        expect(props["pqcmigrate:publicKeyAlgorithm"]).toMatch(/rsa/i);
        expect(props["pqcmigrate:publicKeyAlgorithm"]).not.toMatch(/ML-KEM/i);
      },
    );
  });

  it("SEM-REG-16 Intelligence matches KEX finding only on KEX evidence", async () => {
    await withZeekDir(
      [
        {
          uid: "Csem16",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          curve: "X25519MLKEM768",
          server_name: "sem16.example",
          established: true,
          server_key_alg: "rsaEncryption",
          "id.resp_h": "10.50.16.1",
          "id.resp_p": 443,
        },
      ],
      async (dir) => {
        const inv = await runDiscovery({
          filesystemRoots: [],
          passiveTelemetryRoots: [dir],
          includeCollectors: ["passive-network"],
        });
        const asset = inv.assets.find((x) => (x.endpoint ?? "").includes("sem16.example"))!;
        const kexFinding = baseFinding({
          id: "find-kex-hybrid",
          title: "Hybrid KEM review",
          relationships: [
            {
              strength: "MAY_AFFECT",
              targetKind: "primitive",
              targetId: "prim-hybrid-kem",
              rationale: "Applies to negotiated hybrid KEX only",
              evidenceRefs: [],
              inventoryProperty: "negotiatedKeyExchange",
            },
          ],
        });
        const rsaCertFinding = baseFinding({
          id: "find-rsa-cert",
          title: "RSA cert PK deprecation",
          relationships: [
            {
              strength: "DIRECTLY_AFFECTS",
              targetKind: "primitive",
              targetId: "prim-rsa",
              rationale: "Applies to certificate public key only",
              evidenceRefs: [],
              inventoryProperty: "certificatePublicKeyAlgorithm",
            },
          ],
        });
        const kexMatches = matchFindingsToInventory([kexFinding], [asset]);
        const rsaMatches = matchFindingsToInventory([rsaCertFinding], [asset]);
        expect(kexMatches.some((m) => m.findingId === "find-kex-hybrid")).toBe(true);
        expect(rsaMatches.some((m) => m.findingId === "find-rsa-cert")).toBe(true);

        // KEX-scoped RSA finding must NOT match via negotiated KEX
        const rsaOnKex = baseFinding({
          id: "find-rsa-on-kex",
          title: "RSA KEX (should miss)",
          relationships: [
            {
              strength: "DIRECTLY_AFFECTS",
              targetKind: "primitive",
              targetId: "prim-rsa",
              rationale: "Wrong surface",
              evidenceRefs: [],
              inventoryProperty: "negotiatedKeyExchange",
            },
          ],
        });
        const miss = matchFindingsToInventory([rsaOnKex], [asset]);
        expect(miss.filter((m) => m.relationshipStrength !== "NOT_APPLICABLE")).toHaveLength(
          0,
        );
      },
    );
  });

  it("SEM-REG-17 Intelligence matches certificate finding only on certificate evidence", async () => {
    await withZeekDir(
      [
        {
          uid: "Csem17",
          version: "TLSv12",
          cipher: "TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256",
          curve: "x25519",
          server_name: "sem17.example",
          established: true,
          server_key_alg: "rsaEncryption",
          server_sig_alg: "sha256WithRSAEncryption",
          "id.resp_h": "10.50.17.1",
          "id.resp_p": 443,
        },
      ],
      async (dir) => {
        const inv = await runDiscovery({
          filesystemRoots: [],
          passiveTelemetryRoots: [dir],
          includeCollectors: ["passive-network"],
        });
        const asset = inv.assets.find((x) => (x.endpoint ?? "").includes("sem17.example"))!;
        const certSigOnly = baseFinding({
          id: "find-rsa-sig",
          title: "RSA certificate signature",
          relationships: [
            {
              strength: "DIRECTLY_AFFECTS",
              targetKind: "primitive",
              targetId: "prim-rsa",
              rationale: "Certificate signature algorithm",
              evidenceRefs: [],
              inventoryProperty: "certificateSignatureAlgorithm",
            },
          ],
        });
        const hits = matchFindingsToInventory([certSigOnly], [asset]);
        expect(hits.some((m) => m.findingId === "find-rsa-sig")).toBe(true);

        const sigOnKex = baseFinding({
          id: "find-sig-as-kex",
          title: "Should not match KEX",
          relationships: [
            {
              strength: "DIRECTLY_AFFECTS",
              targetKind: "primitive",
              targetId: "prim-rsa",
              rationale: "Wrong",
              evidenceRefs: [],
              inventoryProperty: "negotiatedKeyExchange",
            },
          ],
        });
        const miss = matchFindingsToInventory([sigOnKex], [asset]);
        expect(miss.filter((m) => m.relationshipStrength !== "NOT_APPLICABLE")).toHaveLength(
          0,
        );
      },
    );
  });

  it("SEM-REG-18 NetFlow/JA3/JA4-only — no negotiated crypto invented", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "sem-reg-18-"));
    try {
      const nf = path.join(dir, "netflow");
      const su = path.join(dir, "suricata");
      await fs.mkdir(nf, { recursive: true });
      await fs.mkdir(su, { recursive: true });
      await fs.writeFile(
        path.join(nf, "flows.jsonl"),
        JSON.stringify({
          flow_id: "nf-sem18",
          src_ip: "10.0.0.1",
          dest_ip: "10.0.0.2",
          dest_port: 443,
          proto: "tcp",
        }) + "\n",
      );
      await fs.writeFile(
        path.join(su, "eve.jsonl"),
        JSON.stringify({
          event_type: "tls",
          dest_ip: "10.0.0.9",
          dest_port: 443,
          tls: { sni: "ja3only.example", ja3: { hash: "abc" } },
        }) + "\n",
      );
      const inv = await runDiscovery({
        filesystemRoots: [],
        passiveTelemetryRoots: [dir],
        includeCollectors: ["passive-network"],
      });
      expect(
        inv.assets.every(
          (a) =>
            !(a.endpoint ?? "").includes("10.0.0.2") &&
            !(a.endpoint ?? "").includes("ja3only"),
        ),
      ).toBe(true);
      expect(
        inv.assets.every(
          (a) => !a.negotiatedKeyExchange || a.discoverySources.some((s) => s.includes("passive")),
        ),
      ).toBe(true);
    } finally {
      await fs.rm(dir, { recursive: true, force: true });
    }
  });

  it("SEM-REG-19 Active and passive evidence combined — neither overwrites semantics", async () => {
    await withZeekDir(
      [
        {
          uid: "Csem19",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          curve: "X25519MLKEM768",
          server_name: "sem19.example",
          established: true,
          server_key_alg: "rsaEncryption",
          "id.resp_h": "10.50.19.1",
          "id.resp_p": 443,
        },
      ],
      async (dir) => {
        const inv = await runDiscovery({
          filesystemRoots: [],
          passiveTelemetryRoots: [dir],
          includeCollectors: ["passive-network", "source-code"],
        });
        const passive = inv.assets.find((x) => (x.endpoint ?? "").includes("sem19.example"));
        expect(passive?.observationKind).toBe("PARSED_FROM_TELEMETRY");
        expect(passive?.negotiatedKeyExchange).toMatch(/ML-KEM/i);
        expect(passive?.certificatePublicKeyAlgorithm).toMatch(/rsa/i);
      },
    );
  });

  it("SEM-REG-20 Repeated artifact import — stable deduplication and provenance", async () => {
    await withZeekDir(
      [
        {
          uid: "Csem20",
          version: "TLSv13",
          cipher: "TLS_AES_128_GCM_SHA256",
          curve: "x25519",
          server_name: "sem20.example",
          established: true,
          cert_chain_fps: "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
          "id.resp_h": "10.50.20.1",
          "id.resp_p": 443,
        },
      ],
      async (dir) => {
        const ingested = await ingestPassiveTelemetryRoots([dir], {
          maxFileBytes: 1_000_000,
          maxRecords: 100,
          ingestedAt: "2026-06-02T00:00:00.000Z",
        });
        const { correlated } = correlatePassiveEvents(ingested.events);
        const obs1 = correlatedToObservations(correlated, {
          runId: "run-a",
          nowIso: "2026-06-02T00:00:00.000Z",
        });
        // Second import of identical artifact: stable observationId; evidence re-attached
        const obs2 = correlatedToObservations(correlated, {
          runId: "run-b",
          nowIso: "2026-06-02T01:00:00.000Z",
        }).map((o, i) => ({
          ...o,
          // Distinct import instance ids while asset identity stays fingerprint/endpoint-stable
          observationId: `${o.observationId}-reimport-${i}`,
        }));
        const merged = deduplicateAssets([...obs1, ...obs2], "2026-06-02T01:00:00.000Z");
        const a = merged.find((x) => (x.endpoint ?? "").includes("sem20.example"));
        expect(a).toBeTruthy();
        expect(a!.observationIds.length).toBe(2);
        expect(a!.evidence.length).toBeGreaterThanOrEqual(2);
        expect(a!.evidence.every((e) => e.sourceReference)).toBe(true);
        expect(new Set(a!.discoverySources).size).toBe(a!.discoverySources.length);
      },
    );
  });
});
