import { createServer } from "node:https";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import {
  calibrateConfidence,
  deriveActiveTlsSemantics,
  explainMigrationPriority,
  runDiscovery,
} from "../../../discovery";

describe("ADV-DISC-004 active TLS negotiated semantics", () => {
  it("separates TLS 1.2 cipher-inferred KEX from certificate public key", () => {
    const sem = deriveActiveTlsSemantics({
      protocol: "TLSv1.2",
      cipher: "ECDHE-RSA-AES128-GCM-SHA256",
      certificatePublicKeyAlgorithm: "RSA-2048",
      probeAcceptedCiphers: ["ECDHE-RSA-AES128-GCM-SHA256", "AES128-GCM-SHA256"],
    });
    expect(sem.negotiatedKeyExchange).toBe("ECDHE");
    expect(sem.certificatePublicKeyAlgorithm).toBe("RSA-2048");
    expect(sem.postureAlgorithm).toBe("ECDHE");
    expect(sem.algorithmMeaning).toBe("negotiated-key-exchange");
    expect(sem.metadata.probeAcceptedAreNotAdvertisements).toBe("true");
    expect(sem.cryptographicEvidenceStatus.probeAcceptedCiphers).toBe(
      "probe-budget",
    );
  });

  it("does not invent TLS 1.3 KEX from AEAD cipher names", () => {
    const sem = deriveActiveTlsSemantics({
      protocol: "TLSv1.3",
      cipher: "TLS_AES_128_GCM_SHA256",
      certificatePublicKeyAlgorithm: "RSA-2048",
    });
    expect(sem.negotiatedKeyExchange).toBeUndefined();
    expect(sem.postureAlgorithm).toBe("RSA-2048");
    expect(sem.algorithmMeaning).toBe("certificate-public-key");
    expect(sem.metadata.tls13KexGroupUnavailableFromNode).toBe("true");
    expect(sem.notes.some((n) => /TLS 1\.3 cipher suites do not encode/i.test(n))).toBe(
      true,
    );
  });

  it("prefers ephemeral stack KEX over cipher inference", () => {
    const sem = deriveActiveTlsSemantics({
      protocol: "TLSv1.2",
      cipher: "ECDHE-RSA-AES128-GCM-SHA256",
      certificatePublicKeyAlgorithm: "RSA-2048",
      ephemeralKeyType: "ECDH",
      ephemeralKeyName: "X25519",
    });
    expect(sem.negotiatedKeyExchange).toBe("ECDHE");
    expect(sem.selectedKeyExchangeGroup).toBe("X25519");
    expect(sem.metadata.kexProvenance).toBe("observed");
  });

  it("live authorized probe emits first-class negotiated fields (not peer-certificate-public-key meaning)", async () => {
    spawnSync(
      "openssl",
      [
        "req",
        "-x509",
        "-newkey",
        "rsa:2048",
        "-keyout",
        "/tmp/pqc-adv004.key",
        "-out",
        "/tmp/pqc-adv004.crt",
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
        key: readFileSync("/tmp/pqc-adv004.key"),
        cert: readFileSync("/tmp/pqc-adv004.crt"),
        // Prefer TLS 1.2 so cipher-name KEX inference is exercisable in CI.
        minVersion: "TLSv1.2",
        maxVersion: "TLSv1.2",
        ciphers: "ECDHE-RSA-AES128-GCM-SHA256",
      },
      (_req, res) => {
        res.end("ok");
      },
    );
    const port = await new Promise<number>((resolve, reject) => {
      server.listen(0, "127.0.0.1", () => {
        const addr = server.address();
        if (!addr || typeof addr === "string") reject(new Error("no port"));
        else resolve(addr.port);
      });
    });
    try {
      const inv = await runDiscovery({
        tlsEndpoints: [{ host: "127.0.0.1", port }],
        authorizeTls: true,
        includeCollectors: ["tls-endpoint"],
        timeoutMs: 5000,
        concurrency: 2,
      });
      const tls = inv.assets.find((a) => a.assetType === "tls-endpoint");
      expect(tls).toBeTruthy();
      expect(tls!.negotiatedCipher).toBeTruthy();
      expect(tls!.certificatePublicKeyAlgorithm).toMatch(/RSA/i);
      expect(tls!.metadata?.algorithmMeaning).not.toBe(
        "peer-certificate-public-key",
      );
      expect([
        "negotiated-key-exchange",
        "certificate-public-key",
        "unknown",
      ]).toContain(tls!.metadata?.algorithmMeaning);
      // When TLS 1.2 ECDHE negotiates, KEX and cert PK must be distinct fields.
      if (tls!.negotiatedKeyExchange) {
        expect(tls!.algorithm).toBe(tls!.negotiatedKeyExchange);
        expect(tls!.certificatePublicKeyAlgorithm).not.toBe(
          tls!.negotiatedKeyExchange,
        );
        expect(tls!.metadata?.algorithmMeaning).toBe("negotiated-key-exchange");
      } else {
        expect(tls!.algorithm).toBe(tls!.certificatePublicKeyAlgorithm);
        expect(tls!.metadata?.algorithmMeaning).toBe("certificate-public-key");
      }
      expect(tls!.metadata?.probeAcceptedAreNotAdvertisements).toBe("true");
      expect(tls!.evidence[0]?.confidenceBand).toBe("direct-tls-handshake");
      const rec = explainMigrationPriority(tls!);
      expect(rec.observed.some((o) => o.startsWith("algorithmMeaning="))).toBe(
        true,
      );
      expect(
        rec.whyPriority.some((w) => /ordinal evidence band/i.test(w)),
      ).toBe(true);
    } finally {
      await new Promise<void>((res, rej) =>
        server.close((e) => (e ? rej(e) : res())),
      );
    }
  });
});

describe("ADV-DISC-007 confidence calibration honesty", () => {
  it("maps evidence classes to ordinal bands (not magic call-site numbers)", () => {
    expect(
      calibrateConfidence({
        collectorId: "certificates",
        observationKind: "DIRECTLY_OBSERVED",
      }).band,
    ).toBe("direct-x509-parse");
    expect(
      calibrateConfidence({
        collectorId: "source-code",
        observationKind: "UNKNOWN",
        detectionCategory: "COMMENT_MATCH",
      }),
    ).toMatchObject({ band: "source-comment", confidence: 0.1 });
    expect(
      calibrateConfidence({
        collectorId: "source-code",
        observationKind: "PARSED_FROM_SOURCE",
        detectionCategory: "API_CALL_DETECTED",
      }),
    ).toMatchObject({ band: "source-api-call", confidence: 0.6 });
    expect(
      calibrateConfidence({
        collectorId: "dependencies",
        observationKind: "INFERRED",
      }),
    ).toMatchObject({ band: "dependency-manifest-inferred", confidence: 0.4 });
    expect(
      calibrateConfidence({
        collectorId: "passive-network",
        observationKind: "PARSED_FROM_TELEMETRY",
        handshakeCompleteness: "established",
      }).band,
    ).toBe("telemetry-established");
    expect(
      calibrateConfidence({
        collectorId: "passive-network",
        observationKind: "PARSED_FROM_TELEMETRY",
        handshakeCompleteness: "incomplete",
      }).band,
    ).toBe("telemetry-incomplete");
  });

  it("certificate collector emits confidenceBand on evidence", async () => {
    const lab = "examples/discovery-lab";
    const inv = await runDiscovery({
      filesystemRoots: [lab],
      includeCollectors: ["certificates"],
    });
    const cert = inv.assets.find((a) => a.assetType === "certificate");
    expect(cert).toBeTruthy();
    expect(cert!.evidence[0]?.confidenceBand).toBe("direct-x509-parse");
    expect(cert!.evidence[0]?.notes?.some((n) => /ordinal evidence band/i.test(n))).toBe(
      true,
    );
    const rec = explainMigrationPriority(cert!);
    expect(rec.whyPriority.some((w) => /confidenceBands=/.test(w))).toBe(true);
    expect(rec.action).not.toBe("insufficient-evidence");
  });

  it("comment matches remain insufficient-evidence under calibrated bands", async () => {
    const { mkdtempSync, mkdirSync, writeFileSync } = await import("node:fs");
    const { tmpdir } = await import("node:os");
    const path = await import("node:path");
    const root = mkdtempSync(path.join(tmpdir(), "adv007-"));
    mkdirSync(path.join(root, "src"));
    writeFileSync(
      path.join(root, "src", "note.py"),
      "# ECDSA P-256 mentioned only\ndef noop():\n    return 1\n",
    );
    const inv = await runDiscovery({
      filesystemRoots: [root],
      includeCollectors: ["source-code"],
    });
    const comment = inv.assets.find((a) => a.detectionCategory === "COMMENT_MATCH");
    expect(comment).toBeTruthy();
    expect(comment!.evidence[0]?.confidenceBand).toBe("source-comment");
    expect(comment!.evidence[0]?.confidence).toBeLessThan(0.3);
    expect(explainMigrationPriority(comment!).action).toBe(
      "insufficient-evidence",
    );
  });
});
