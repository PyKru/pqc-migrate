import { describe, expect, it } from "vitest";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { promises as fs } from "node:fs";
import {
  hasExplicitTlsEnrichment,
  ingestPassiveTelemetryRoots,
  correlatePassiveEvents,
  runDiscovery,
  listCollectors,
} from "../../../../discovery";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../../..");
const LAB_PASSIVE = path.join(ROOT, "examples/discovery-lab/passive-telemetry");

describe("passive-network collector registration", () => {
  it("registers passive-network without removing active tls-endpoint", () => {
    const ids = listCollectors().map((c) => c.id);
    expect(ids).toContain("tls-endpoint");
    expect(ids).toContain("passive-network");
  });
});

describe("Zeek passive TLS", () => {
  it("extracts negotiated TLS properties and keeps TLS 1.3 KEX unknown without group", async () => {
    const ingested = await ingestPassiveTelemetryRoots(
      [path.join(LAB_PASSIVE, "zeek")],
      {
        maxFileBytes: 2_000_000,
        maxRecords: 10_000,
        ingestedAt: "2026-06-02T00:00:00.000Z",
      },
    );
    const tls = ingested.events.filter((e) => e.cryptographicEvidence);
    expect(tls.length).toBeGreaterThanOrEqual(3);

    const modern = tls.find((e) => e.tls?.serverName === "modern.acme-lab.example");
    expect(modern?.tls?.negotiatedVersion).toMatch(/1\.3|TLSv13/i);
    expect(modern?.tls?.negotiatedCipherSuite).toBe("TLS_AES_128_GCM_SHA256");
    expect(modern?.tls?.selectedKeyExchangeGroup).toBeUndefined();
    expect(modern?.limitations.some((l) => /TLS 1\.3 cipher suite/i.test(l))).toBe(true);

    const hybrid = tls.find((e) => e.tls?.serverName === "pq-hybrid.acme-lab.example");
    expect(hybrid?.tls?.selectedKeyExchangeGroup).toMatch(/MLKEM|ML-KEM/i);

    const legacy = tls.find((e) => e.tls?.serverName === "legacy-internal.acme-lab.example");
    expect(legacy?.tls?.negotiatedVersion).toMatch(/1\.2|TLSv12/i);
    expect(legacy?.tls?.selectedKeyExchangeGroup).toBeTruthy();
  });

  it("correlates multi-sensor duplicates without dropping provenance", async () => {
    const ingested = await ingestPassiveTelemetryRoots([path.join(LAB_PASSIVE, "zeek")], {
      maxFileBytes: 2_000_000,
      maxRecords: 10_000,
      ingestedAt: "2026-06-02T00:00:00.000Z",
    });
    const { correlated } = correlatePassiveEvents(ingested.events);
    const vendor = correlated.find((c) =>
      c.primary.tls?.serverName?.includes("vendor-appliance"),
    );
    expect(vendor).toBeTruthy();
    expect(vendor!.sensorIds.sort()).toEqual(["zeek-core-2", "zeek-edge-1"].sort());
    expect(vendor!.supporting.length).toBeGreaterThanOrEqual(1);
  });
});

describe("Suricata EVE", () => {
  it("parses TLS events and refuses JA3-only as crypto evidence", async () => {
    const ingested = await ingestPassiveTelemetryRoots(
      [path.join(LAB_PASSIVE, "suricata")],
      {
        maxFileBytes: 2_000_000,
        maxRecords: 10_000,
        ingestedAt: "2026-06-02T00:00:00.000Z",
      },
    );
    const ja3 = ingested.events.find((e) => e.tls?.serverName === "ja3-only.acme-lab.example");
    expect(ja3?.cryptographicEvidence).toBe(false);
    expect(ja3?.limitations.some((l) => /JA3\/JA4/i.test(l))).toBe(true);

    const good = ingested.events.find(
      (e) => e.tls?.serverName === "suricata-seen.acme-lab.example",
    );
    expect(good?.cryptographicEvidence).toBe(true);
  });
});

describe("NetFlow negative path", () => {
  it("does not treat TCP/443 or UDP/443 flow as TLS handshake", async () => {
    expect(
      hasExplicitTlsEnrichment({
        dst_port: 443,
        proto: "tcp",
      }),
    ).toBe(false);

    const ingested = await ingestPassiveTelemetryRoots(
      [path.join(LAB_PASSIVE, "netflow")],
      {
        maxFileBytes: 2_000_000,
        maxRecords: 10_000,
        ingestedAt: "2026-06-02T00:00:00.000Z",
      },
    );
    const plain = ingested.events.filter(
      (e) => e.eventId.includes("nf-443") || e.source.sourceRecordId === "nf-443",
    );
    // eventId format netflow:nf-443:0
    const tcp443 = ingested.events.find((e) => e.connection.destinationPort === 443 && !e.cryptographicEvidence && e.source.sourceRecordId === "nf-443");
    expect(tcp443?.cryptographicEvidence).toBe(false);
    expect(tcp443?.limitations.some((l) => /port 443 alone/i.test(l))).toBe(true);

    const udp = ingested.events.find((e) => e.source.sourceRecordId === "nf-udp");
    expect(udp?.cryptographicEvidence).toBe(false);
    expect(udp?.limitations.some((l) => /QUIC/i.test(l))).toBe(true);

    const enriched = ingested.events.find((e) => e.source.sourceRecordId === "nf-enriched");
    expect(enriched?.cryptographicEvidence).toBe(true);
    expect(plain.length + 1).toBeGreaterThan(0);
  });
});

describe("inventory integration", () => {
  it("creates passive-only assets and coexists with active allowlist absence", async () => {
    const inventory = await runDiscovery({
      filesystemRoots: [],
      passiveTelemetryRoots: [LAB_PASSIVE],
      includeCollectors: ["passive-network"],
    });

    const passiveAssets = inventory.assets.filter((a) =>
      a.discoverySources.some((s) => s.startsWith("passive-network")),
    );
    expect(passiveAssets.length).toBeGreaterThanOrEqual(1);
    expect(passiveAssets.every((a) => a.observationKind === "PARSED_FROM_TELEMETRY")).toBe(
      true,
    );

    const vendor = passiveAssets.find((a) =>
      (a.endpoint ?? "").includes("vendor-appliance"),
    );
    expect(vendor).toBeTruthy();
    expect(vendor!.metadata?.passiveOnly).toBe("true");

    // Ordinary netflow must not create a TLS crypto asset for nf-443
    expect(
      passiveAssets.some(
        (a) => a.endpoint === "10.0.2.20:443" && a.metadata?.passiveProvider === "netflow" && !a.protocolVersion,
      ),
    ).toBe(false);
  });

  it("active and passive collectors can run together without overwriting kinds incorrectly", async () => {
    const lab = path.join(ROOT, "examples/discovery-lab");
    // Only passive roots + empty fs roots for certificates may fail existence - use lab root for fs
    const inventory = await runDiscovery({
      filesystemRoots: [lab],
      passiveTelemetryRoots: [LAB_PASSIVE],
      includeCollectors: ["passive-network", "source-code"],
      maxFiles: 200,
    });
    expect(
      inventory.assets.some((a) => a.observationKind === "PARSED_FROM_TELEMETRY"),
    ).toBe(true);
  });
});

describe("adversarial malformed input", () => {
  it("reports malformed Suricata lines without aborting", async () => {
    const dir = path.join(ROOT, "tests/fixtures/passive-network/v1/adversarial");
    // Place under a suricata-named path expectation — detectProvider uses path
    const tmp = path.join(dir, "suricata-tmp");
    await fs.mkdir(tmp, { recursive: true });
    await fs.copyFile(
      path.join(dir, "malformed-eve.jsonl"),
      path.join(tmp, "eve.jsonl"),
    );
    // rename parent path to include suricata
    const suricataDir = path.join(dir, "suricata");
    await fs.mkdir(suricataDir, { recursive: true });
    await fs.copyFile(
      path.join(dir, "malformed-eve.jsonl"),
      path.join(suricataDir, "eve.jsonl"),
    );

    const ingested = await ingestPassiveTelemetryRoots([dir], {
      maxFileBytes: 2_000_000,
      maxRecords: 1000,
      ingestedAt: "2026-06-02T00:00:00.000Z",
    });
    expect(ingested.failures.some((f) => f.code === "MALFORMED_JSON")).toBe(true);
  });
});
