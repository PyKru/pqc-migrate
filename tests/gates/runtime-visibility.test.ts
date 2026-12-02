import { describe, expect, it } from "vitest";
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createServer } from "node:https";
import { execSync } from "node:child_process";
import { discoverCryptoEstate } from "../../migration/discovery";
import { discoverRuntimeCryptoHints } from "../../migration/discovery/runtime";
import {
  assessTlsEndpoint,
  DEFAULT_CIPHERS,
  MIN_CIPHER_DICTIONARY_SIZE,
} from "../../infrastructure/tls/endpoint";
import { assessTlsConfigs } from "../../infrastructure/tls/assess";

describe("gate:runtime-visibility (independent product)", () => {
  it("declares product version 0.1.0-alpha in GATE.md", () => {
    const body = readFileSync(
      path.resolve(__dirname, "../../gates/runtime-visibility/GATE.md"),
      "utf8",
    );
    expect(body).toContain("0.1.0-alpha");
    expect(body).toContain("Release-blocking for platform:** **no");
    expect(body).toContain("independent product");
  });

  it("deep discovery yields measurable manifest/API findings", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "gate-rt-"));
    writeFileSync(
      path.join(dir, "package.json"),
      JSON.stringify({ dependencies: { jsonwebtoken: "9.0.0" } }),
    );
    mkdirSync(path.join(dir, "src"));
    writeFileSync(
      path.join(dir, "src", "a.ts"),
      `import crypto from "node:crypto"; crypto.publicEncrypt(k, b);\n`,
    );
    const report = await discoverCryptoEstate(dir, { deep: true });
    const deepHits = report.dependencies.filter(
      (d) =>
        d.evidenceReference.includes("#manifest") ||
        d.evidenceReference.includes("#api-usage"),
    );
    expect(deepHits.length).toBeGreaterThan(0);
  });

  it("runtime discovery requires authorization", async () => {
    await expect(
      discoverRuntimeCryptoHints({ pid: process.pid, authorize: false }),
    ).rejects.toThrow(/authorization/i);
  });

  it("runtime maps inspect works when authorized (Linux)", async () => {
    const result = await discoverRuntimeCryptoHints({
      pid: process.pid,
      authorize: true,
    });
    expect(result.readOnly).toBe(true);
    expect(result.authorized).toBe(true);
    expect(result.notes.some((n) => /not a full dynamic tracer/i.test(n))).toBe(
      true,
    );
  });

  it("TLS file assess vs endpoint audit are distinct measurable modes", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "gate-tls-"));
    writeFileSync(
      path.join(dir, "nginx.conf"),
      "ssl_protocols TLSv1.2 TLSv1.3;\nssl_certificate /x;\n",
    );
    const configured = await assessTlsConfigs(dir);
    expect(configured.readOnly).toBe(true);
    expect(configured.findings.length).toBeGreaterThan(0);

    execSync(
      `openssl req -x509 -newkey rsa:2048 -keyout ${dir}/k.pem -out ${dir}/c.pem -days 1 -nodes -subj /CN=localhost`,
      { stdio: "pipe" },
    );
    const server = createServer(
      {
        key: readFileSync(`${dir}/k.pem`),
        cert: readFileSync(`${dir}/c.pem`),
      },
      (_q, r) => r.end("ok"),
    );
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const addr = server.address();
    if (!addr || typeof addr === "string") throw new Error("no port");
    const observed = await assessTlsEndpoint({
      host: "127.0.0.1",
      port: addr.port,
      maxConnections: 18,
      minIntervalMs: 10,
      timeoutMs: 3000,
      sni: "localhost",
      sniMatrix: ["localhost"],
      alpn: ["http/1.1"],
    });
    server.close();
    expect(observed.auditMode).toBe("multi-connection-cipher-audit");
    expect(observed.connectionBudget.used).toBeLessThanOrEqual(
      observed.connectionBudget.maxConnections,
    );
    expect(observed.observed.probes.length).toBeGreaterThan(1);
    expect(DEFAULT_CIPHERS.length).toBeGreaterThanOrEqual(MIN_CIPHER_DICTIONARY_SIZE);
    expect(DEFAULT_CIPHERS.length).toBeGreaterThanOrEqual(20);
    expect(observed.cipherDictionarySize).toBeGreaterThanOrEqual(20);
    expect(observed.dictionaryMetrics.dictionarySize).toBeGreaterThanOrEqual(20);
    expect(observed.dictionaryMetrics.tls13AeadDoesNotEncodeKex).toBe(true);
    expect(observed.dictionaryMetrics.familyCoverage.tls13Aead).toBeGreaterThanOrEqual(3);
    expect(observed.dictionaryMetrics.familyCoverage.ecdhe).toBeGreaterThanOrEqual(4);
    expect(observed.observed.sniMatrix.length).toBeGreaterThan(0);
    expect(observed.observed.alpnMatrix.length).toBeGreaterThan(0);
    expect(
      observed.observed.ciphersAccepted.length +
        observed.observed.ciphersRejected.length,
    ).toBeGreaterThan(0);
    // Configured (file) vs observed (endpoint) remain separate report types.
    expect(configured.findings[0]?.sourcePath).toContain("nginx.conf");
    expect(observed.configured).toBe("not-applicable");
  });

  it("GATE.md records broader dictionary metrics without promoting past 0.1.0-alpha", () => {
    const body = readFileSync(
      path.resolve(__dirname, "../../gates/runtime-visibility/GATE.md"),
      "utf8",
    );
    expect(body).toContain("0.1.0-alpha");
    expect(body).toMatch(/dictionaryMetrics|broader cipher dictionary metrics/i);
    expect(body).not.toMatch(/^\*\*Status\*\*\s*\n+.*0\.2\.0\s*$/m);
  });
});
