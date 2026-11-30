/**
 * PASS-ADV-15 — Passive artifact integrity & reproducibility.
 * Semantic TLS interpretation and artifact integrity are separate assurance properties.
 */
import { describe, expect, it } from "vitest";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  ingestPassiveTelemetryRoots,
  runDiscovery,
  buildPassiveArtifactManifest,
  verifyPassiveArtifactManifest,
  verifyPassiveInventoryArtifacts,
} from "../../../../discovery";

async function withZeek(
  body: string,
  fn: (dir: string, sslPath: string) => Promise<void>,
): Promise<void> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "adv15-"));
  const zeek = path.join(dir, "zeek");
  await fs.mkdir(zeek, { recursive: true });
  const sslPath = path.join(zeek, "ssl.jsonl");
  await fs.writeFile(sslPath, body, "utf8");
  try {
    await fn(dir, sslPath);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

const SAMPLE =
  JSON.stringify({
    uid: "Cadv15",
    version: "TLSv13",
    cipher: "TLS_AES_128_GCM_SHA256",
    curve: "x25519",
    server_name: "integrity.example",
    established: true,
    "id.resp_h": "10.80.1.1",
    "id.resp_p": 443,
  }) + "\n";

describe("passive artifact integrity (PASS-ADV-15)", () => {
  it("hashes artifacts at ingestion and reports INTACT on re-hash", async () => {
    await withZeek(SAMPLE, async (dir) => {
      const ingested = await ingestPassiveTelemetryRoots([dir], {
        maxFileBytes: 1_000_000,
        maxRecords: 100,
        ingestedAt: "2026-06-02T00:00:00.000Z",
      });
      expect(ingested.artifactManifest?.digests.length).toBeGreaterThanOrEqual(1);
      const d = ingested.artifactManifest!.digests[0]!;
      expect(d.sha256).toMatch(/^[a-f0-9]{64}$/);
      expect(d.byteLength).toBeGreaterThan(0);
      expect(d.recordIds.length).toBeGreaterThan(0);

      const report = await verifyPassiveArtifactManifest(ingested.artifactManifest!);
      expect(report.allIntact).toBe(true);
      expect(report.summary.intact).toBe(report.summary.total);
      expect(report.checks.every((c) => c.status === "INTACT")).toBe(true);
    });
  });

  it("detects MODIFIED / SUBSTITUTED when artifact content changes after import", async () => {
    await withZeek(SAMPLE, async (dir, sslPath) => {
      const ingested = await ingestPassiveTelemetryRoots([dir], {
        maxFileBytes: 1_000_000,
        maxRecords: 100,
        ingestedAt: "2026-06-02T00:00:00.000Z",
      });
      const before = ingested.artifactManifest!;
      // Mutate artifact after ingest
      await fs.writeFile(
        sslPath,
        SAMPLE +
          JSON.stringify({
            uid: "Cmut",
            version: "TLSv12",
            cipher: "TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256",
            curve: "x25519",
            server_name: "mutated.example",
            established: true,
            "id.resp_h": "10.80.1.2",
            "id.resp_p": 443,
          }) +
          "\n",
        "utf8",
      );
      const report = await verifyPassiveArtifactManifest(before);
      expect(report.allIntact).toBe(false);
      expect(
        report.checks.some(
          (c) =>
            c.status === "MODIFIED" ||
            c.status === "SUBSTITUTED" ||
            c.status === "TRUNCATED",
        ),
      ).toBe(true);
    });
  });

  it("detects TRUNCATED when artifact shrinks after import", async () => {
    await withZeek(SAMPLE + SAMPLE, async (dir, sslPath) => {
      const ingested = await ingestPassiveTelemetryRoots([dir], {
        maxFileBytes: 1_000_000,
        maxRecords: 100,
        ingestedAt: "2026-06-02T00:00:00.000Z",
      });
      await fs.writeFile(sslPath, "{}\n", "utf8");
      const report = await verifyPassiveArtifactManifest(ingested.artifactManifest!);
      expect(report.allIntact).toBe(false);
      expect(report.checks.some((c) => c.status === "TRUNCATED")).toBe(true);
    });
  });

  it("detects MISSING when artifact is removed after import", async () => {
    await withZeek(SAMPLE, async (dir, sslPath) => {
      const ingested = await ingestPassiveTelemetryRoots([dir], {
        maxFileBytes: 1_000_000,
        maxRecords: 100,
        ingestedAt: "2026-06-02T00:00:00.000Z",
      });
      await fs.rm(sslPath);
      const report = await verifyPassiveArtifactManifest(ingested.artifactManifest!);
      expect(report.allIntact).toBe(false);
      expect(report.checks.some((c) => c.status === "MISSING")).toBe(true);
    });
  });

  it("binds inventory evidence to artifact hash and verifies via inventory", async () => {
    await withZeek(SAMPLE, async (dir, sslPath) => {
      const inv = await runDiscovery({
        filesystemRoots: [],
        passiveTelemetryRoots: [dir],
        includeCollectors: ["passive-network"],
      });
      const asset = inv.assets.find((a) =>
        (a.endpoint ?? "").includes("integrity.example"),
      );
      expect(asset?.metadata?.sourceArtifactHash).toMatch(/^[a-f0-9]{64}$/);
      expect(asset?.evidence[0]?.contentFingerprint).toBe(
        asset?.metadata?.sourceArtifactHash,
      );
      expect(asset?.evidence[0]?.sourceReference).toBe(sslPath);

      const ok = await verifyPassiveInventoryArtifacts(inv);
      expect(ok.allIntact).toBe(true);

      await fs.writeFile(sslPath, "tampered\n", "utf8");
      const bad = await verifyPassiveInventoryArtifacts(inv);
      expect(bad.allIntact).toBe(false);
    });
  });

  it("re-import of unchanged artifact yields stable digest; changed artifact yields new digest", async () => {
    await withZeek(SAMPLE, async (dir, sslPath) => {
      const a = await ingestPassiveTelemetryRoots([dir], {
        maxFileBytes: 1_000_000,
        maxRecords: 100,
        ingestedAt: "2026-06-02T00:00:00.000Z",
      });
      const b = await ingestPassiveTelemetryRoots([dir], {
        maxFileBytes: 1_000_000,
        maxRecords: 100,
        ingestedAt: "2026-06-02T01:00:00.000Z",
      });
      expect(a.artifactManifest!.digests[0]!.sha256).toBe(
        b.artifactManifest!.digests[0]!.sha256,
      );

      await fs.writeFile(sslPath, SAMPLE + "#changed\n", "utf8");
      const c = await ingestPassiveTelemetryRoots([dir], {
        maxFileBytes: 1_000_000,
        maxRecords: 100,
        ingestedAt: "2026-06-02T02:00:00.000Z",
      });
      expect(c.artifactManifest!.digests[0]!.sha256).not.toBe(
        a.artifactManifest!.digests[0]!.sha256,
      );
      // Prior manifest still detects change
      const prior = await verifyPassiveArtifactManifest(a.artifactManifest!);
      expect(prior.allIntact).toBe(false);
    });
  });

  it("buildPassiveArtifactManifest dedupes paths and retains record ids", async () => {
    await withZeek(SAMPLE + SAMPLE.replace("Cadv15", "Cadv15b"), async (dir) => {
      const ingested = await ingestPassiveTelemetryRoots([dir], {
        maxFileBytes: 1_000_000,
        maxRecords: 100,
        ingestedAt: "2026-06-02T00:00:00.000Z",
      });
      const man = buildPassiveArtifactManifest(
        ingested.events,
        "2026-06-02T00:00:00.000Z",
      );
      expect(man.digests).toHaveLength(1);
      expect(man.digests[0]!.recordIds.length).toBeGreaterThanOrEqual(2);
    });
  });
});
