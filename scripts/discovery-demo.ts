/**
 * Reproducible local discovery demonstration (synthetic discovery-lab).
 */
import { createServer } from "node:https";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import path from "node:path";
import { discoveryInventoryToCbom, runDiscovery } from "../discovery";

async function withLocalTls<T>(
  certPath: string,
  keyPath: string,
  fn: (port: number) => Promise<T>,
): Promise<T> {
  // Generate ephemeral key+cert for live probe if only public cert exists
  const { generateKeyPairSync } = await import("node:crypto");
  const { privateKey, publicKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
  });
  // Prefer lab RSA cert for identity display; create self-signed for listen
  const selfsigned = await import("node:child_process").then(({ spawnSync }) => {
    const r = spawnSync(
      "openssl",
      [
        "req",
        "-x509",
        "-newkey",
        "rsa:2048",
        "-keyout",
        "/tmp/pqc-disc-demo.key",
        "-out",
        "/tmp/pqc-disc-demo.crt",
        "-days",
        "1",
        "-nodes",
        "-subj",
        "/CN=127.0.0.1",
      ],
      { encoding: "utf8" },
    );
    if (r.status !== 0) throw new Error(r.stderr || "openssl failed");
    return {
      key: readFileSync("/tmp/pqc-disc-demo.key"),
      cert: readFileSync("/tmp/pqc-disc-demo.crt"),
    };
  });
  void privateKey;
  void publicKey;
  void certPath;
  void keyPath;

  const server = createServer(selfsigned, (_req, res) => {
    res.writeHead(200);
    res.end("discovery-lab");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  if (!addr || typeof addr === "string") throw new Error("no port");
  try {
    return await fn(addr.port);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((e) => (e ? reject(e) : resolve())),
    );
  }
}

async function main() {
  const lab = path.resolve("examples/discovery-lab");
  const outDir = path.resolve("docs/evidence/discovery");
  mkdirSync(outDir, { recursive: true });

  const inventory = await withLocalTls("", "", async (port) =>
    runDiscovery({
      filesystemRoots: [lab],
      tlsEndpoints: [{ host: "127.0.0.1", port }],
      authorizeTls: true,
      includeCollectors: [
        "certificates",
        "tls-endpoint",
        "source-code",
        "dependencies",
        "ssh",
      ],
      timeoutMs: 5000,
      concurrency: 2,
    }),
  );

  const cbom = discoveryInventoryToCbom(inventory);
  writeFileSync(
    path.join(outDir, "discovery-inventory.json"),
    JSON.stringify(inventory, null, 2),
  );
  writeFileSync(
    path.join(outDir, "discovery-cbom.json"),
    JSON.stringify(cbom, null, 2),
  );

  const report = {
    ok: true,
    packageVersion: inventory.packageVersion,
    kind: "discovery-demo",
    synthetic: true,
    summary: inventory.summary,
    topPriorities: inventory.assets
      .slice()
      .sort((a, b) => b.migrationPriority - a.migrationPriority)
      .slice(0, 8)
      .map((a) => ({
        assetType: a.assetType,
        algorithm: a.algorithm,
        observationKind: a.observationKind,
        quantumClassification: a.quantumClassification,
        migrationPriority: a.migrationPriority,
        reasons: a.classificationReasons,
      })),
    failures: inventory.failures,
    limitations: inventory.limitations,
    outputs: {
      inventory: "docs/evidence/discovery/discovery-inventory.json",
      cbom: "docs/evidence/discovery/discovery-cbom.json",
    },
  };
  writeFileSync(
    path.join(outDir, "discovery-demo-report.json"),
    JSON.stringify(report, null, 2),
  );
  console.log(JSON.stringify(report, null, 2));
  if (!report.ok) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
