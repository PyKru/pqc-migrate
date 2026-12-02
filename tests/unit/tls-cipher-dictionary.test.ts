import { describe, expect, it } from "vitest";
import { createServer } from "node:https";
import { execSync } from "node:child_process";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import {
  CIPHER_DICTIONARY,
  DEFAULT_ALPN_CANDIDATES,
  DEFAULT_CIPHERS,
  MIN_CIPHER_DICTIONARY_SIZE,
  buildCipherDictionaryMetrics,
  mapCipherSuite,
  summarizeDictionaryCoverage,
} from "../../infrastructure/tls/cipher-dictionary";
import { assessTlsEndpoint } from "../../infrastructure/tls/endpoint";

describe("L-RT-TLS-DICT cipher dictionary + algorithm mapping", () => {
  it("expands default dictionary beyond alpha floor with mapped families", () => {
    expect(DEFAULT_CIPHERS.length).toBeGreaterThanOrEqual(MIN_CIPHER_DICTIONARY_SIZE);
    expect(CIPHER_DICTIONARY.length).toBe(DEFAULT_CIPHERS.length);
    expect(CIPHER_DICTIONARY.length).toBeGreaterThanOrEqual(20);

    const coverage = summarizeDictionaryCoverage(DEFAULT_CIPHERS);
    expect(coverage.tls13Aead).toBeGreaterThanOrEqual(3);
    expect(coverage.ecdhe).toBeGreaterThanOrEqual(4);
    expect(coverage.dhe).toBeGreaterThanOrEqual(1);
    expect(coverage.rsaStatic).toBeGreaterThanOrEqual(2);
    expect(coverage.aeadBulk).toBeGreaterThanOrEqual(8);
    expect(coverage.legacyBulk).toBeGreaterThanOrEqual(1);
  });

  it("never invents TLS 1.3 KEX from AEAD suite names", () => {
    for (const name of [
      "TLS_AES_128_GCM_SHA256",
      "TLS_AES_256_GCM_SHA384",
      "TLS_CHACHA20_POLY1305_SHA256",
      "TLS_AES_128_CCM_SHA256",
    ]) {
      const m = mapCipherSuite(name);
      expect(m.keyExchange).toBe("tls13-aead-no-kex");
      expect(m.tls13AeadDoesNotEncodeKex).toBe(true);
      expect(m.tlsVersions).toEqual(["TLSv1.3"]);
    }
  });

  it("maps TLS 1.2 ECDHE / DHE / static-RSA suite names", () => {
    expect(mapCipherSuite("ECDHE-RSA-AES128-GCM-SHA256").keyExchange).toBe("ecdhe");
    expect(mapCipherSuite("DHE-RSA-AES256-GCM-SHA384").keyExchange).toBe("dhe");
    expect(mapCipherSuite("AES128-GCM-SHA256").keyExchange).toBe("rsa-static");
    expect(mapCipherSuite("DES-CBC3-SHA").bulkCipher).toBe("3des-cbc");
  });

  it("treats hybrid-looking names as name heuristics only", () => {
    const m = mapCipherSuite("ECDHE-RSA-AES256-GCM-SHA384-Kyber");
    expect(m.keyExchange).toBe("hybrid-named");
    expect(m.quantumNameHint).toBe("hybrid-named");
    expect(m.notes.some((n) => /not an IANA suite|not a PQ/i.test(n))).toBe(true);
  });

  it("builds dictionary metrics with tls13 honesty flag", () => {
    const metrics = buildCipherDictionaryMetrics({
      dictionaryNames: DEFAULT_CIPHERS,
      probed: [
        { name: "TLS_AES_128_GCM_SHA256", accepted: true },
        { name: "DES-CBC3-SHA", accepted: false },
      ],
    });
    expect(metrics.dictionarySize).toBe(DEFAULT_CIPHERS.length);
    expect(metrics.probedCount).toBe(2);
    expect(metrics.acceptedCount).toBe(1);
    expect(metrics.rejectedCount).toBe(1);
    expect(metrics.tls13AeadDoesNotEncodeKex).toBe(true);
    expect(metrics.probedMappings[0]?.tls13AeadDoesNotEncodeKex).toBe(true);
  });

  it("expands ALPN candidates beyond the prior three-entry set", () => {
    expect(DEFAULT_ALPN_CANDIDATES.length).toBeGreaterThanOrEqual(4);
    expect(DEFAULT_ALPN_CANDIDATES).toEqual(
      expect.arrayContaining(["h2", "http/1.1", "h3", "acme-tls/1"]),
    );
  });

  it("endpoint audit emits dictionaryMetrics and keeps ALPN/SNI under budget", async () => {
    const dir = mkdtempSync(path.join(tmpdir(), "l-rt-tls-"));
    execSync(
      `openssl req -x509 -newkey rsa:2048 -keyout ${dir}/k.pem -out ${dir}/c.pem -days 1 -nodes -subj /CN=localhost`,
      { stdio: "pipe" },
    );

    const server = createServer(
      {
        key: readFileSync(`${dir}/k.pem`),
        cert: readFileSync(`${dir}/c.pem`),
        ALPNProtocols: ["http/1.1", "h2"],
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
      minIntervalMs: 5,
      timeoutMs: 3000,
      sni: "localhost",
      sniMatrix: ["localhost", "alt.example.test"],
      alpn: ["http/1.1", "h2"],
    });
    server.close();

    expect(observed.connectionBudget.used).toBeLessThanOrEqual(
      observed.connectionBudget.maxConnections,
    );
    expect(observed.cipherDictionarySize).toBeGreaterThanOrEqual(20);
    expect(observed.dictionaryMetrics.dictionarySize).toBe(observed.cipherDictionarySize);
    expect(observed.dictionaryMetrics.tls13AeadDoesNotEncodeKex).toBe(true);
    expect(observed.dictionaryMetrics.familyCoverage.tls13Aead).toBeGreaterThanOrEqual(3);
    expect(observed.observed.sniMatrix.length).toBeGreaterThanOrEqual(2);
    expect(observed.observed.alpnMatrix.length).toBeGreaterThanOrEqual(2);
    expect(
      observed.observed.probes.some(
        (p) => p.offeredMapping?.tls13AeadDoesNotEncodeKex === true,
      ),
    ).toBe(true);
    expect(
      observed.inferred.some((i) => /AEAD cipher suite names do not encode/i.test(i)),
    ).toBe(true);
    expect(
      observed.notes.some((n) => /does not invent TLS 1\.3 KEX/i.test(n)),
    ).toBe(true);
  });
});
