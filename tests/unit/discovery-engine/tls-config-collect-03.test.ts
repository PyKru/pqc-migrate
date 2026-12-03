/**
 * CRI-COLLECT-03 — TLS terminator configuration filesystem vertical.
 *
 * Locks: collectionSourceKind=filesystem_tls_config ≠ provenance sourceKind,
 * PARSED_FROM_CONFIGURATION honesty, evidence-state separation (no cert /
 * runtime / negotiated claims), private-key refusal, INV-CUST file-byte
 * binding, CBOM pointers without MAC secrets, cross-collector non-regression.
 */
import { createHash } from "node:crypto";
import {
  mkdtempSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { discoveryInventoryToCbom, runDiscovery } from "../../../discovery";
import {
  TLS_CONFIG_COLLECTION_SOURCE_KIND,
  bridgeTlsConfigSharedProvenance,
} from "../../../capabilities/discovery/tls-config-provenance";
import { extractTlsTerminatorConfig } from "../../../discovery/collectors/tls-config";
import {
  mintInventoryCustodyReceiptsForAssets,
  resetInventoryCustodyKeyForTests,
  setInventoryCustodyKeyForTests,
} from "../../../capabilities/discovery/inventory-custody";
import { provenanceImpliesCertification } from "../../../shared/domain/evidence";
import {
  assessExposures,
  type CryptographicFinding,
  type InventoryMatch,
} from "../../../intelligence";
import { listCollectors } from "../../../capabilities/discovery/orchestrator";

const LAB = path.resolve("examples/discovery-lab/tls-config");
const LAB_K8S = path.resolve("examples/discovery-lab/k8s-tls");
const LAB_SSH = path.resolve("examples/discovery-lab/ssh");
const LAB_CERTS = path.resolve("examples/discovery-lab/certs");

describe("CRI-COLLECT-03 tls-config provenance vertical", () => {
  it("registers tls-config in the discovery collector registry", () => {
    expect(listCollectors().some((c) => c.id === "tls-config")).toBe(true);
  });

  it("emits collectionSourceKind + sharedProvenance on TLS config evidence", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["tls-config"],
    });
    expect(inv.executionState).toBe("COMPLETED");
    const assets = inv.assets.filter((a) =>
      a.discoverySources.includes("tls-config"),
    );
    expect(assets.length).toBeGreaterThanOrEqual(3);
    for (const asset of assets) {
      expect(asset.assetType).toBe("configuration");
      expect(asset.observationKind).toBe("PARSED_FROM_CONFIGURATION");
      expect(asset.evidence.length).toBeGreaterThan(0);
      for (const ev of asset.evidence) {
        expect(ev.collectorId).toBe("tls-config");
        expect(ev.collectionSourceKind).toBe(TLS_CONFIG_COLLECTION_SOURCE_KIND);
        expect(ev.collectionSourceKind).toBe("filesystem_tls_config");
        expect(ev.method).toBe("tls-terminator-config-parse");
        expect(ev.confidenceBand).toBe("tls-config-declared");
        expect(ev.contentFingerprint).toMatch(/^[0-9a-f]{64}$/);
        expect(ev.sharedProvenance).toBeDefined();
        const prov = ev.sharedProvenance!;
        expect(prov.sourceKind).toBe("automated_harness");
        expect(prov.sourceKind).not.toBe("filesystem_tls_config");
        expect(prov.evidence.trustClass).toBe("locally_reproducible");
        expect(prov.evidence.digest.hex).toBe(ev.contentFingerprint);
        expect(prov.evidence.kind).toBe("discovery-tls-config-artifact");
        expect(prov.producedBy).toMatch(/^tls-config@/);
        expect(provenanceImpliesCertification(prov)).toBe(false);
        const notes = ev.notes ?? [];
        expect(notes.some((n) => /Not negotiated crypto/i.test(n))).toBe(true);
        expect(notes.some((n) => /Not runtime use/i.test(n))).toBe(true);
        expect(
          notes.some((n) => /Not certificate or private-key metadata/i.test(n)),
        ).toBe(true);
      }
      expect(asset.fingerprintSha256).toBeUndefined();
      expect(asset.negotiatedCipher).toBeUndefined();
      expect(asset.negotiatedKeyExchange).toBeUndefined();
    }
  });

  it("ignores configs without TLS terminator directives", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["tls-config"],
    });
    expect(
      inv.assets.every(
        (a) =>
          a.metadata?.declaredTlsProtocols ||
          a.metadata?.declaredCipherSuites ||
          a.metadata?.declaredCertificatePathRefs,
      ),
    ).toBe(true);
    expect(
      extractTlsTerminatorConfig(
        readFileSync(path.join(LAB, "empty-notes.conf"), "utf8"),
      ),
    ).toBeNull();
  });

  it("is idempotent: same roots yield same observationIds across runs", async () => {
    const a = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["tls-config"],
    });
    const b = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["tls-config"],
    });
    const idsA = a.assets.flatMap((x) => x.observationIds).sort();
    const idsB = b.assets.flatMap((x) => x.observationIds).sort();
    expect(idsA).toEqual(idsB);
    expect(idsA.length).toBeGreaterThan(0);
  });

  it("deduplicates repeated protocol tokens in one file", () => {
    const extracted = extractTlsTerminatorConfig(
      [
        "ssl_protocols TLSv1.2 TLSv1.2 TLSv1.3;",
        "ssl_certificate /certs/a.crt;",
        "ssl_certificate /certs/a.crt;",
      ].join("\n"),
    );
    expect(extracted).not.toBeNull();
    expect(extracted!.declaredTlsProtocols).toEqual(["TLSv1.2", "TLSv1.3"]);
    expect(extracted!.declaredCertificatePathRefs).toEqual(["/certs/a.crt"]);
  });

  it("handles empty roots as NO_FILES without claiming complete coverage", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-collect-tls-empty-"));
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["tls-config"],
    });
    expect(inv.assets.filter((a) => a.discoverySources.includes("tls-config"))).toHaveLength(
      0,
    );
    expect(
      inv.failures.some(
        (f) =>
          f.collectorId === "tls-config" &&
          f.code === "NO_FILES" &&
          f.status === "ok",
      ),
    ).toBe(true);
    expect(inv.limitations.some((l) => /no silent upload/i.test(l))).toBe(true);
  });

  it("refuses private-key PEM embedded in a config candidate", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-collect-tls-key-"));
    const keyKind = ["RSA", "PRIVATE", "KEY"].join(" ");
    writeFileSync(
      path.join(dir, "bad.conf"),
      [
        "ssl_protocols TLSv1.2;",
        `-----BEGIN ${keyKind}-----`,
        "fake",
        `-----END ${keyKind}-----`,
        "",
      ].join("\n"),
    );
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["tls-config"],
    });
    expect(
      inv.assets.filter((a) => a.discoverySources.includes("tls-config")),
    ).toHaveLength(0);
    expect(
      inv.failures.some(
        (f) =>
          f.collectorId === "tls-config" &&
          f.code === "PRIVATE_KEY_REFUSED" &&
          f.status === "partial",
      ),
    ).toBe(true);
  });

  it("skips oversized candidates as partial FILE_TOO_LARGE", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-collect-tls-big-"));
    writeFileSync(
      path.join(dir, "huge.conf"),
      `ssl_protocols TLSv1.2;\n${"A".repeat(64 * 1024)}`,
    );
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["tls-config"],
      maxFileBytes: 1024,
    });
    expect(
      inv.assets.filter((a) => a.discoverySources.includes("tls-config")),
    ).toHaveLength(0);
    expect(
      inv.failures.some(
        (f) =>
          f.collectorId === "tls-config" &&
          f.code === "FILE_TOO_LARGE" &&
          f.status === "partial",
      ),
    ).toBe(true);
  });

  it("does not follow symlinked config candidates", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-collect-tls-link-"));
    const target = path.join(dir, "real.conf");
    writeFileSync(target, "ssl_protocols TLSv1.2;\nssl_certificate /certs/x.crt;\n");
    try {
      symlinkSync(target, path.join(dir, "link.conf"));
    } catch {
      // Some environments disallow symlinks; treat as soft skip of this probe.
      return;
    }
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["tls-config"],
    });
    // Real file may still be discovered via walk; symlink itself must not be the sourceReference.
    for (const a of inv.assets.filter((x) =>
      x.discoverySources.includes("tls-config"),
    )) {
      expect(path.basename(a.sourceLocation ?? "")).not.toBe("link.conf");
    }
  });

  it("records certificate path refs without inventing cert fingerprints", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["tls-config"],
    });
    const nginx = inv.assets.find(
      (a) =>
        a.discoverySources.includes("tls-config") &&
        a.metadata?.tlsConfigFlavor === "nginx" &&
        (a.metadata.declaredCertificatePathRefs ?? "").includes("lab-payment"),
    );
    expect(nginx).toBeDefined();
    expect(nginx!.metadata!.declaredCertificatePathRefs).toContain(
      "/certs/lab-payment.crt",
    );
    expect(nginx!.metadata!.declaredPrivateKeyPathRefs).toContain(
      "/secrets/lab-payment.key",
    );
    expect(nginx!.fingerprintSha256).toBeUndefined();
    expect(nginx!.publicKeyFingerprint).toBeUndefined();
    expect(nginx!.subject).toBeUndefined();
  });

  it("does not claim negotiated or runtime fields on configuration assets", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["tls-config"],
    });
    for (const a of inv.assets.filter((x) =>
      x.discoverySources.includes("tls-config"),
    )) {
      expect(a.observationKind).toBe("PARSED_FROM_CONFIGURATION");
      expect(a.negotiatedCipher).toBeUndefined();
      expect(a.negotiatedKeyExchange).toBeUndefined();
      expect(a.selectedKeyExchangeGroup).toBeUndefined();
      expect(a.handshakeCompleteness).toBeUndefined();
      expect(a.detectionCategory).not.toBe("RUNTIME_USAGE_CONFIRMED");
    }
  });

  it("exposes provenance pointers on CBOM without embedding custody MAC", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["tls-config"],
    });
    const cbom = discoveryInventoryToCbom(inv);
    const component = cbom.components.find((c) =>
      c.properties?.some(
        (p) =>
          p.name === "pqcmigrate:evidence.0.collectionSourceKind" &&
          p.value === "filesystem_tls_config",
      ),
    );
    expect(component).toBeDefined();
    const props = Object.fromEntries(
      (component!.properties ?? []).map((p) => [p.name, p.value]),
    );
    expect(props["pqcmigrate:evidence.0.collectionSourceKind"]).toBe(
      "filesystem_tls_config",
    );
    expect(props["pqcmigrate:evidence.0.sharedProvenanceSourceKind"]).toBe(
      "automated_harness",
    );
    expect(props["pqcmigrate:evidence.0.sharedEvidenceTrustClass"]).toBe(
      "locally_reproducible",
    );
    expect(props["pqcmigrate:evidence.0.sharedEvidenceDigestSha256"]).toMatch(
      /^[0-9a-f]{64}$/,
    );
    expect(
      (component!.properties ?? []).some(
        (p) => /mac|hmac/i.test(p.name) || /mac|hmac/i.test(p.value),
      ),
    ).toBe(false);
  });

  it("bridge helper refuses filesystem_tls_config as provenance sourceKind", () => {
    const digest = "d".repeat(64);
    const prov = bridgeTlsConfigSharedProvenance({
      observationId: "obs-tls-cfg",
      executionId: "run-tls-cfg",
      collectorVersion: "0.1.0",
      sourceReference: "/tmp/nginx.conf",
      contentFingerprint: digest,
      observedAt: new Date().toISOString(),
    });
    expect(prov.sourceKind).toBe("automated_harness");
    expect(provenanceImpliesCertification(prov)).toBe(false);

    expect(() =>
      bridgeTlsConfigSharedProvenance({
        observationId: "obs-tls-cfg-bad",
        executionId: "run-tls-cfg",
        collectorVersion: "0.1.0",
        sourceReference: "/tmp/nginx.conf",
        contentFingerprint: digest,
        observedAt: new Date().toISOString(),
        provenanceSourceKind: "filesystem_tls_config" as "automated_harness",
      }),
    ).toThrow(/filesystem_tls_config/);
  });

  it("contentFingerprint matches raw config file / INV-CUST digest", async () => {
    setInventoryCustodyKeyForTests(Buffer.alloc(32, 21).toString("base64"));
    try {
      const inv = await runDiscovery({
        filesystemRoots: [LAB],
        includeCollectors: ["tls-config"],
      });
      const asset = inv.assets.find((a) =>
        a.discoverySources.includes("tls-config"),
      );
      expect(asset).toBeDefined();
      const ev = asset!.evidence[0]!;
      const fileBytes = readFileSync(ev.sourceReference);
      const fileSha = createHash("sha256").update(fileBytes).digest("hex");
      expect(ev.contentFingerprint).toBe(fileSha);
      expect(ev.sharedProvenance!.evidence.digest.hex).toBe(fileSha);

      const receipts = inv.inventoryCustodyReceipts ?? [];
      const receipt = receipts.find((r) => r.sourcePath === ev.sourceReference);
      expect(receipt).toBeDefined();
      expect(receipt!.contentSha256).toBe(ev.contentFingerprint);
    } finally {
      resetInventoryCustodyKeyForTests();
    }
  });

  it("INV-CUST gate — without receipts UNKNOWN; with matching receipts CONFIRMED", async () => {
    setInventoryCustodyKeyForTests(Buffer.alloc(32, 23).toString("base64"));
    try {
      const inv = await runDiscovery({
        filesystemRoots: [LAB],
        includeCollectors: ["tls-config"],
      });
      const sample = inv.assets.find((a) =>
        a.discoverySources.includes("tls-config"),
      );
      expect(sample).toBeDefined();
      expect(sample!.evidence[0]?.sharedProvenance).toBeDefined();
      expect(inv.inventoryCustodyReceipts?.length).toBeGreaterThan(0);

      const finding: CryptographicFinding = {
        id: "collect-03-tls-cfg-find",
        title: "TLS config provenance≠confirmation",
        summary: "s",
        sourceReferences: [],
        findingType: "standards-deprecation",
        attackModel: {
          classicalAttacker: true,
          quantumAttacker: true,
          passive: true,
          active: false,
          offline: true,
          online: false,
          asymptotic: false,
          concrete: true,
          demonstrated: true,
          complexityNotes: [],
        },
        securityImpact: "s",
        relationships: [
          {
            strength: "DIRECTLY_AFFECTS",
            targetKind: "primitive",
            targetId: "prim-tls",
            rationale: "TLS",
            evidenceRefs: ["t"],
            inventoryProperty: "algorithm",
          },
        ],
        applicabilityConditions: [],
        status: "CLAIM_EXTRACTED",
        confidence: { level: "high", rationale: ["t"] },
        knowledgeBaseVersion: "kb-2026.11.0",
        synthetic: true,
      };
      const match: InventoryMatch = {
        matchId: "m-tls-cfg",
        findingId: "collect-03-tls-cfg-find",
        assetId: sample!.assetId,
        observationIds: sample!.observationIds,
        matchingRule: "algorithm",
        rationale: "TLS config declared",
        relationshipStrength: "DIRECTLY_AFFECTS",
        observationKind: "PARSED_FROM_CONFIGURATION",
        confidence: { level: "high", rationale: ["t"] },
        unresolvedQuestions: [],
      };

      const without = assessExposures([finding], [match], {
        assets: [sample!],
      });
      expect(without[0]!.state).toBe("UNKNOWN");
      expect(without[0]!.evidenceTrust?.trusted).toBe(false);

      const withReceipts = assessExposures([finding], [match], {
        assets: [sample!],
        inventoryCustodyReceipts: inv.inventoryCustodyReceipts,
      });
      expect(withReceipts[0]!.evidenceTrust?.trusted).toBe(true);
      expect(withReceipts[0]!.state).toBe("CONFIRMED_AFFECTED");

      const reminted = mintInventoryCustodyReceiptsForAssets(inv.assets, {
        maxBytes: inv.scope.maxFileBytes,
      });
      expect(Array.isArray(reminted)).toBe(true);
    } finally {
      resetInventoryCustodyKeyForTests();
    }
  });

  it("partial failure must not look like complete coverage", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-collect-tls-partial-"));
    writeFileSync(
      path.join(dir, "ok.conf"),
      "ssl_protocols TLSv1.3;\nssl_certificate /certs/ok.crt;\n",
    );
    writeFileSync(
      path.join(dir, "too-big.conf"),
      `ssl_protocols TLSv1.2;\n${"B".repeat(32 * 1024)}`,
    );
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["tls-config"],
      maxFileBytes: 2048,
    });
    expect(
      inv.assets.filter((a) => a.discoverySources.includes("tls-config")).length,
    ).toBeGreaterThanOrEqual(1);
    expect(
      inv.failures.some(
        (f) => f.collectorId === "tls-config" && f.status === "partial",
      ),
    ).toBe(true);
    // Standing limitations still present; partial ≠ CONTINUOUS_INGESTION_READY.
    expect(inv.limitations.join("\n")).not.toMatch(/CONTINUOUS_INGESTION_READY/);
  });

  it("does not inflate confidence above tls-config-declared band", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["tls-config"],
    });
    for (const a of inv.assets.filter((x) =>
      x.discoverySources.includes("tls-config"),
    )) {
      for (const ev of a.evidence) {
        expect(ev.confidenceBand).toBe("tls-config-declared");
        expect(ev.confidence).toBeLessThanOrEqual(0.7);
        expect(ev.confidenceBand).not.toBe("direct-x509-parse");
        expect(ev.confidenceBand).not.toBe("direct-tls-handshake");
      }
    }
  });

  it("preserves peer collectors (certs / ssh / k8s-tls) without cross-contamination", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB_CERTS, LAB_SSH, LAB_K8S, LAB],
      includeCollectors: ["certificates", "ssh", "kubernetes-tls", "tls-config"],
    });
    const bySource = (id: string) =>
      inv.assets.filter((a) => a.discoverySources.includes(id));
    expect(bySource("certificates").length).toBeGreaterThan(0);
    expect(bySource("ssh").length).toBeGreaterThan(0);
    expect(bySource("kubernetes-tls").length).toBeGreaterThan(0);
    expect(bySource("tls-config").length).toBeGreaterThan(0);
    for (const a of bySource("tls-config")) {
      expect(a.assetType).toBe("configuration");
      const tlsEv = a.evidence.filter((e) => e.collectorId === "tls-config");
      expect(tlsEv.length).toBeGreaterThan(0);
      expect(
        tlsEv.every((e) => e.collectionSourceKind === "filesystem_tls_config"),
      ).toBe(true);
      // Configuration-declared vertical must not emit negotiated fields.
      expect(a.negotiatedCipher).toBeUndefined();
      expect(a.negotiatedKeyExchange).toBeUndefined();
    }
    for (const a of bySource("kubernetes-tls")) {
      const k8sEv = a.evidence.filter((e) => e.collectorId === "kubernetes-tls");
      expect(k8sEv.length).toBeGreaterThan(0);
      expect(
        k8sEv.every((e) => e.collectionSourceKind === "filesystem_k8s_tls"),
      ).toBe(true);
    }
  });

  it("does not modify passive-network or kubernetes-tls collector sources", async () => {
    const { existsSync } = await import("node:fs");
    expect(
      existsSync(path.resolve("discovery/collectors/passive-network/index.ts")),
    ).toBe(true);
    const tlsCfgSrc = readFileSync(
      path.resolve("discovery/collectors/tls-config.ts"),
      "utf8",
    );
    expect(tlsCfgSrc).not.toMatch(/passive-network/);
    expect(tlsCfgSrc).not.toMatch(/kubernetesTlsCollector/);
    expect(tlsCfgSrc).not.toMatch(/sshCollector/);
  });

  it("malformed / marker-only without extractable fields yields null extract", () => {
    expect(extractTlsTerminatorConfig("ssl_protocols\n")).toBeNull();
    expect(extractTlsTerminatorConfig("")).toBeNull();
    expect(
      extractTlsTerminatorConfig("listen 80;\nserver_name example;\n"),
    ).toBeNull();
  });

  it("parses HAProxy bind crt and cipher declarations", () => {
    const extracted = extractTlsTerminatorConfig(
      readFileSync(path.join(LAB, "haproxy-mixed.cfg"), "utf8"),
    );
    expect(extracted).not.toBeNull();
    expect(extracted!.flavor).toBe("haproxy");
    expect(extracted!.declaredCertificatePathRefs).toContain(
      "/certs/lab-bundle.pem",
    );
    expect(extracted!.declaredCipherSuites.length).toBeGreaterThan(0);
    expect(
      extracted!.declaredTlsProtocols.some((p) => /TLSv1\.2|no-SSLv3/i.test(p)),
    ).toBe(true);
  });
});
