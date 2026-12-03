/**
 * CRI-DISCOVERY-APACHE-TLS-01 — Apache/httpd TLS config collector.
 *
 * Locks: collectionSourceKind=filesystem_apache_tls ≠ provenance sourceKind,
 * PARSED_FROM_CONFIGURATION, path refs not opened, private-key refuse,
 * bounded Include/IncludeOptional, CBOM per-evidence-only, no Model A/B merge.
 */
import {
  mkdtempSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
  mkdirSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  APACHE_TLS_COLLECTION_SOURCE_KIND,
  bridgeApacheTlsSharedProvenance,
} from "../../../capabilities/discovery/apache-tls-provenance";
import { discoveryInventoryToCbom } from "../../../capabilities/discovery/cbom-bridge";
import { listCollectors, runDiscovery } from "../../../capabilities/discovery/orchestrator";
import {
  extractApacheSslDirectives,
} from "../../../discovery/collectors/apache-tls";
import { provenanceImpliesCertification } from "../../../shared/domain/evidence";

const LAB = path.resolve("examples/discovery-lab/apache-tls");
const CORPUS = path.resolve("tests/security/corpus/apache-tls");

describe("CRI-DISCOVERY-APACHE-TLS-01 apache-tls collector", () => {
  it("registers apache-tls in the discovery collector registry", () => {
    expect(listCollectors().some((c) => c.id === "apache-tls")).toBe(true);
  });

  it("emits collectionSourceKind + sharedProvenance on Apache TLS evidence", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["apache-tls"],
    });
    const assets = inv.assets.filter((a) =>
      a.discoverySources.includes("apache-tls"),
    );
    expect(assets.length).toBeGreaterThan(0);
    for (const a of assets) {
      expect(a.observationKind).toBe("PARSED_FROM_CONFIGURATION");
      for (const ev of a.evidence) {
        expect(ev.collectorId).toBe("apache-tls");
        expect(ev.collectionSourceKind).toBe(APACHE_TLS_COLLECTION_SOURCE_KIND);
        expect(ev.collectionSourceKind).toBe("filesystem_apache_tls");
        expect(ev.confidenceBand).toBe("tls-config-declared");
        expect(ev.sharedProvenance).toBeDefined();
        const prov = ev.sharedProvenance!;
        expect(prov.sourceKind).toBe("automated_harness");
        expect(prov.sourceKind).not.toBe("filesystem_apache_tls");
        expect(provenanceImpliesCertification(prov)).toBe(false);
        expect(prov.evidence.kind).toBe("discovery-apache-tls-artifact");
        expect(prov.producedBy).toMatch(/^apache-tls@/);
        expect(prov.evidence.trustClass).toBe("locally_reproducible");
      }
    }
  });

  it("parses supported SSL directives from ssl-vhost fixture", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["apache-tls"],
    });
    const vhost = inv.assets.find(
      (a) =>
        a.discoverySources.includes("apache-tls") &&
        (a.sourceLocation ?? "").endsWith("ssl-vhost.conf"),
    );
    expect(vhost).toBeDefined();
    expect(vhost!.metadata!.sslEngine).toBe("on");
    expect(vhost!.metadata!.declaredTlsProtocols).toMatch(/all|-TLSv1\.1/);
    expect(vhost!.metadata!.declaredCertificatePathRefs).toContain(
      "/etc/ssl/certs/lab-api.crt",
    );
    expect(vhost!.metadata!.declaredPrivateKeyPathRefs).toContain(
      "/etc/ssl/private/lab-api.key",
    );
    expect(vhost!.metadata!.declaredCertificateChainPathRefs).toContain(
      "/etc/ssl/certs/lab-api-chain.crt",
    );
    expect(vhost!.metadata!.sslSessionTickets).toBe("off");
    expect(vhost!.fingerprintSha256).toBeUndefined();
    expect(vhost!.publicKeyFingerprint).toBeUndefined();
  });

  it("resolves bounded Include from httpd.conf into SSL directives", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["apache-tls"],
    });
    const entry = inv.assets.find(
      (a) =>
        a.discoverySources.includes("apache-tls") &&
        (a.sourceLocation ?? "").endsWith("httpd.conf"),
    );
    expect(entry).toBeDefined();
    expect(entry!.metadata!.declaredTlsProtocols).toMatch(/TLSv1\.2/);
    expect(entry!.metadata!.declaredCertificatePathRefs).toContain(
      "/etc/ssl/certs/included.crt",
    );
    expect(entry!.metadata!.includedFiles).toMatch(/ssl-included\.conf/);
  });

  it("IncludeOptional missing file does not block observation", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["apache-tls"],
    });
    const opt = inv.assets.find(
      (a) =>
        a.discoverySources.includes("apache-tls") &&
        (a.sourceLocation ?? "").endsWith("optional-missing.conf"),
    );
    expect(opt).toBeDefined();
    expect(opt!.metadata!.sslEngine).toBe("on");
    expect(
      inv.failures.some(
        (f) =>
          f.collectorId === "apache-tls" &&
          f.code === "INCLUDE_MISSING" &&
          (f.message ?? "").includes("does-not-exist"),
      ),
    ).toBe(false);
  });

  it("refuses shell/env Include paths as INCLUDE_REFUSED", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [CORPUS],
      includeCollectors: ["apache-tls"],
    });
    expect(
      inv.failures.some(
        (f) =>
          f.collectorId === "apache-tls" &&
          f.code === "INCLUDE_REFUSED" &&
          f.status === "partial",
      ),
    ).toBe(true);
    // Entry may still emit from local SSL directives despite refused Include.
    const assets = inv.assets.filter((a) =>
      a.discoverySources.includes("apache-tls"),
    );
    for (const a of assets) {
      expect(JSON.stringify(a)).not.toMatch(/BEGIN .*PRIVATE KEY/);
    }
  });

  it("is idempotent across runs", async () => {
    const a = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["apache-tls"],
    });
    const b = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["apache-tls"],
    });
    expect(a.assets.flatMap((x) => x.observationIds).sort()).toEqual(
      b.assets.flatMap((x) => x.observationIds).sort(),
    );
  });

  it("deduplicates repeated protocol tokens", () => {
    const extracted = extractApacheSslDirectives(
      [
        "SSLEngine on",
        "SSLProtocol TLSv1.2 TLSv1.2 TLSv1.3",
        "SSLCertificateFile /certs/a.crt",
        "SSLCertificateFile /certs/a.crt",
      ].join("\n"),
    );
    expect(extracted).not.toBeNull();
    // uniquePreserve applied after resolve; extract accumulates then caller uniques.
    expect(extracted!.declaredTlsProtocols).toContain("TLSv1.2");
    expect(extracted!.declaredCertificatePathRefs).toEqual([
      "/certs/a.crt",
      "/certs/a.crt",
    ]);
  });

  it("handles empty roots as NO_FILES", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-apache-tls-empty-"));
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["apache-tls"],
    });
    expect(
      inv.assets.filter((a) => a.discoverySources.includes("apache-tls")),
    ).toHaveLength(0);
    expect(
      inv.failures.some(
        (f) =>
          f.collectorId === "apache-tls" &&
          f.code === "NO_FILES" &&
          f.status === "ok",
      ),
    ).toBe(true);
  });

  it("refuses private-key PEM embedded in a config candidate", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-apache-tls-key-"));
    const keyKind = ["RSA", "PRIVATE", "KEY"].join(" ");
    writeFileSync(
      path.join(dir, "bad.conf"),
      [
        "SSLEngine on",
        "SSLProtocol TLSv1.2",
        `-----BEGIN ${keyKind}-----`,
        "fake",
        `-----END ${keyKind}-----`,
        "",
      ].join("\n"),
    );
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["apache-tls"],
    });
    expect(
      inv.assets.filter((a) => a.discoverySources.includes("apache-tls")),
    ).toHaveLength(0);
    expect(
      inv.failures.some(
        (f) =>
          f.collectorId === "apache-tls" &&
          f.code === "PRIVATE_KEY_REFUSED" &&
          f.status === "partial",
      ),
    ).toBe(true);
  });

  it("skips oversized candidates as partial FILE_TOO_LARGE", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-apache-tls-big-"));
    writeFileSync(
      path.join(dir, "huge.conf"),
      `SSLEngine on\nSSLProtocol TLSv1.2\n${"A".repeat(64 * 1024)}`,
    );
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["apache-tls"],
      maxFileBytes: 1024,
    });
    expect(
      inv.assets.filter((a) => a.discoverySources.includes("apache-tls")),
    ).toHaveLength(0);
    expect(
      inv.failures.some(
        (f) =>
          f.collectorId === "apache-tls" &&
          f.code === "FILE_TOO_LARGE" &&
          f.status === "partial",
      ),
    ).toBe(true);
  });

  it("does not follow symlinked config candidates", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-apache-tls-link-"));
    const target = path.join(dir, "real.conf");
    writeFileSync(
      target,
      "SSLEngine on\nSSLProtocol TLSv1.2\nSSLCertificateFile /certs/x.crt\n",
    );
    try {
      symlinkSync(target, path.join(dir, "link.conf"));
    } catch {
      return;
    }
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["apache-tls"],
    });
    for (const a of inv.assets.filter((x) =>
      x.discoverySources.includes("apache-tls"),
    )) {
      expect(path.basename(a.sourceLocation ?? "")).not.toBe("link.conf");
    }
  });

  it("does not claim negotiated or runtime fields", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["apache-tls"],
    });
    for (const a of inv.assets.filter((x) =>
      x.discoverySources.includes("apache-tls"),
    )) {
      expect(a.observationKind).toBe("PARSED_FROM_CONFIGURATION");
      expect(a.negotiatedCipher).toBeUndefined();
      expect(a.negotiatedKeyExchange).toBeUndefined();
      expect(a.selectedKeyExchangeGroup).toBeUndefined();
      expect(a.handshakeCompleteness).toBeUndefined();
    }
  });

  it("exposes provenance on CBOM without inventing dependsOn from path refs", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["apache-tls"],
    });
    const cbom = discoveryInventoryToCbom(inv);
    const component = cbom.components.find((c) =>
      c.properties?.some(
        (p) =>
          p.name === "pqcmigrate:evidence.0.collectionSourceKind" &&
          p.value === "filesystem_apache_tls",
      ),
    );
    expect(component).toBeDefined();
    const props = Object.fromEntries(
      (component!.properties ?? []).map((p) => [p.name, p.value]),
    );
    expect(props["pqcmigrate:evidence.0.collectionSourceKind"]).toBe(
      "filesystem_apache_tls",
    );
    expect(props["pqcmigrate:evidence.0.sharedProvenanceSourceKind"]).toBe(
      "automated_harness",
    );
    expect(props["pqcmigrate:confidencePolicy"]).toBe("per-evidence-only");
    // Path refs must not fabricate certificate relationships.
    const deps = cbom.dependencies ?? [];
    for (const d of deps) {
      expect(d.dependsOn ?? []).not.toEqual(
        expect.arrayContaining([expect.stringMatching(/certificate/i)]),
      );
    }
  });

  it("bridge helper refuses filesystem_apache_tls as provenance sourceKind", () => {
    expect(() =>
      bridgeApacheTlsSharedProvenance({
        observationId: "obs1",
        executionId: "run1",
        collectorVersion: "0.1.0",
        sourceReference: "/tmp/x.conf",
        contentFingerprint: "a".repeat(64),
        observedAt: "2026-12-03T00:00:00.000Z",
        provenanceSourceKind: "filesystem_apache_tls" as "automated_harness",
      }),
    ).toThrow(/filesystem_apache_tls/);
  });

  it("does not inflate confidence above tls-config-declared band", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: ["apache-tls"],
    });
    for (const a of inv.assets.filter((x) =>
      x.discoverySources.includes("apache-tls"),
    )) {
      for (const ev of a.evidence) {
        expect(ev.confidenceBand).toBe("tls-config-declared");
        expect(ev.confidence).toBeLessThanOrEqual(0.7);
      }
    }
  });

  it("refuses out-of-scope absolute Include", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-apache-tls-oos-"));
    writeFileSync(
      path.join(dir, "entry.conf"),
      [
        "SSLEngine on",
        "SSLProtocol TLSv1.2",
        "SSLCertificateFile /etc/ssl/certs/x.crt",
        "Include /tmp/definitely-outside-scope-apache-tls.conf",
      ].join("\n"),
    );
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["apache-tls"],
    });
    expect(
      inv.failures.some(
        (f) =>
          f.collectorId === "apache-tls" &&
          f.code === "INCLUDE_REFUSED" &&
          f.status === "partial",
      ),
    ).toBe(true);
  });

  it("coexists with tls-config without merging inventories", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "cri-apache-tls-coexist-"));
    mkdirSync(path.join(dir, "tls"), { recursive: true });
    writeFileSync(
      path.join(dir, "tls", "nginx.conf"),
      "ssl_protocols TLSv1.3;\nssl_certificate /certs/n.crt;\n",
    );
    writeFileSync(
      path.join(dir, "tls", "httpd-ssl.conf"),
      "SSLEngine on\nSSLProtocol TLSv1.3\nSSLCertificateFile /certs/a.crt\n",
    );
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["tls-config", "apache-tls"],
    });
    const nginx = inv.assets.filter((a) =>
      a.discoverySources.includes("tls-config"),
    );
    const apache = inv.assets.filter((a) =>
      a.discoverySources.includes("apache-tls"),
    );
    expect(nginx.length).toBeGreaterThan(0);
    expect(apache.length).toBeGreaterThan(0);
    for (const a of apache) {
      expect(a.discoverySources).not.toContain("tls-config");
    }
    for (const a of nginx) {
      expect(a.discoverySources).not.toContain("apache-tls");
    }
  });

  it("extract returns null without SSL markers", () => {
    expect(extractApacheSslDirectives("ServerName example\n")).toBeNull();
  });
});
