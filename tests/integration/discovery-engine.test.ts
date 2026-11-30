import { createServer } from "node:https";
import { readFileSync, symlinkSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import {
  DiscoveryScopeError,
  discoveryInventoryToCbom,
  runDiscovery,
} from "../../discovery";
import { validateCbomDocument } from "../../core/interop/cbom/validate";

const LAB = path.resolve("examples/discovery-lab");

function startSelfSignedServer(): Promise<{
  port: number;
  close: () => Promise<void>;
}> {
  spawnSync(
    "openssl",
    [
      "req",
      "-x509",
      "-newkey",
      "rsa:2048",
      "-keyout",
      "/tmp/pqc-disc-it.key",
      "-out",
      "/tmp/pqc-disc-it.crt",
      "-days",
      "1",
      "-nodes",
      "-subj",
      "/CN=127.0.0.1",
    ],
    { encoding: "utf8" },
  );
  const server = createServer(
    {
      key: readFileSync("/tmp/pqc-disc-it.key"),
      cert: readFileSync("/tmp/pqc-disc-it.crt"),
    },
    (_req, res) => {
      res.end("ok");
    },
  );
  return new Promise((resolve, reject) => {
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      if (!addr || typeof addr === "string") {
        reject(new Error("no port"));
        return;
      }
      resolve({
        port: addr.port,
        close: () =>
          new Promise((res, rej) => server.close((e) => (e ? rej(e) : res()))),
      });
    });
  });
}

describe("discovery engine integration", () => {
  it("discovers certs, source, deps, ssh from discovery-lab", async () => {
    const inv = await runDiscovery({
      filesystemRoots: [LAB],
      includeCollectors: [
        "certificates",
        "source-code",
        "dependencies",
        "ssh",
      ],
    });
    expect(inv.summary.totalAssets).toBeGreaterThanOrEqual(8);
    expect(inv.assets.some((a) => a.assetType === "certificate")).toBe(true);
    expect(inv.assets.some((a) => a.observationKind === "DIRECTLY_OBSERVED")).toBe(
      true,
    );
    expect(inv.assets.some((a) => a.observationKind === "INFERRED")).toBe(true);
    expect(inv.assets.some((a) => a.observationKind === "PARSED_FROM_SOURCE")).toBe(
      true,
    );
    expect(
      inv.assets.some((a) => a.quantumClassification === "QUANTUM_VULNERABLE"),
    ).toBe(true);
    const cbom = discoveryInventoryToCbom(inv);
    const v = validateCbomDocument(cbom);
    expect(v.ok).toBe(true);
  });

  it("probes allowlisted TLS endpoint when authorized", async () => {
    const srv = await startSelfSignedServer();
    try {
      const inv = await runDiscovery({
        filesystemRoots: [LAB],
        tlsEndpoints: [{ host: "127.0.0.1", port: srv.port }],
        authorizeTls: true,
        includeCollectors: ["tls-endpoint"],
        timeoutMs: 5000,
        concurrency: 2,
      });
      expect(inv.assets.some((a) => a.assetType === "tls-endpoint")).toBe(true);
      expect(
        inv.assets.find((a) => a.assetType === "tls-endpoint")?.observationKind,
      ).toBe("DIRECTLY_OBSERVED");
    } finally {
      await srv.close();
    }
  });

  it("rejects TLS without authorization", async () => {
    await expect(
      runDiscovery({
        tlsEndpoints: [{ host: "127.0.0.1", port: 443 }],
        authorizeTls: false,
        includeCollectors: ["tls-endpoint"],
      }),
    ).rejects.toBeInstanceOf(DiscoveryScopeError);
  });

  it("does not follow symlink escape outside scope", async () => {
    const evil = mkdtempSync(path.join(tmpdir(), "disc-evil-"));
    writeFileSync(path.join(evil, "secret.pem"), "not-a-cert");
    const scoped = mkdtempSync(path.join(tmpdir(), "disc-scope-"));
    symlinkSync(evil, path.join(scoped, "link-out"));
    // root itself is real; nested symlink dirs are skipped by collectors
    const inv = await runDiscovery({
      filesystemRoots: [scoped],
      includeCollectors: ["certificates"],
    });
    expect(
      inv.assets.every(
        (a) => !a.sourceLocation || !a.sourceLocation.includes(evil),
      ),
    ).toBe(true);
  });
});
