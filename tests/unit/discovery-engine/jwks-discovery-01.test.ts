/**
 * CRI-DISCOVERY-JWKS-01 Phase B — jwks collector + adversarial canaries.
 */

import { createServer } from "node:http";
import { mkdtempSync, writeFileSync, rmSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  listCollectors,
  runDiscovery,
} from "../../../capabilities/discovery/orchestrator";
import {
  JWKS_COLLECTION_SOURCE_KIND,
  JWKS_EVIDENCE_REF_KIND,
  bridgeJwksSharedProvenance,
} from "../../../capabilities/discovery/jwks-provenance";
import { discoveryInventoryToCbom } from "../../../capabilities/discovery/cbom-bridge";
import {
  collectC6ScanBlobs,
  checkC6SecretSafety,
  CANARY_JWKS_D_DO_NOT_EMIT,
  CANARY_JWKS_K_DO_NOT_EMIT,
} from "../../../discovery/conformance/checks";
import { adapterFor } from "../../../discovery/conformance/adapters/registry";
import {
  CANARY_JWKS_D_DO_NOT_EMIT as D_CANARY,
  CANARY_JWKS_K_DO_NOT_EMIT as K_CANARY,
  ecOkpJwks,
  keysBudgetBombJwks,
  mixedPublicPrivateJwks,
  nestingBombJson,
  nodeBudgetBombJson,
  octJwk,
  privateOnlyJwks,
  privateRsaJwk,
  publicOnlyJwks,
  publicRsaJwk,
  stringBudgetBombJwks,
  writeJwks,
} from "../../../discovery/conformance/adapters/jwks-fixtures";
import { FIXTURE_PRIVATE_KEY_PEM } from "../../../discovery/conformance/adapters/fixtures";
import { jwksCollector } from "../../../discovery/collectors/jwks";
import {
  JWKS_PARSE_BUDGETS,
  parseJwksPublicKeys,
} from "../../../discovery/collectors/jwks-parse";
import { buildDiscoveryScope } from "../../../capabilities/discovery/scope";
import { fingerprintBytes } from "../../../capabilities/discovery/identity";

const tmpDirs: string[] = [];

function tmpRoot(prefix: string): string {
  const dir = mkdtempSync(path.join(tmpdir(), prefix));
  tmpDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tmpDirs.length) {
    const d = tmpDirs.pop();
    if (d) rmSync(d, { recursive: true, force: true });
  }
});

function assertNoJwksCanaries(blobs: string[]): void {
  for (const b of blobs) {
    expect(b).not.toContain(CANARY_JWKS_D_DO_NOT_EMIT);
    expect(b).not.toContain(CANARY_JWKS_K_DO_NOT_EMIT);
    expect(b).not.toContain(D_CANARY);
    expect(b).not.toContain(K_CANARY);
    expect(b).not.toMatch(/-----BEGIN ([A-Z0-9]+ )?PRIVATE KEY-----/);
  }
}

async function collectJwks(dir: string) {
  const scope = buildDiscoveryScope({
    filesystemRoots: [dir],
    includeCollectors: ["jwks"],
  });
  return jwksCollector.collect({
    scope,
    runId: "test-run",
    nowIso: new Date().toISOString(),
  });
}

describe("CRI-DISCOVERY-JWKS-01 jwks collector", () => {
  it("registers jwks in the discovery collector registry", () => {
    expect(listCollectors().some((c) => c.id === "jwks")).toBe(true);
  });

  it("AC-JWKS-01: public-only RSA JWKS → DIRECTLY_OBSERVED", async () => {
    const dir = tmpRoot("cri-jwks-01-");
    const body = publicOnlyJwks();
    const filePath = writeJwks(path.join(dir, "keys.jwks"), body);
    const raw = Buffer.from(JSON.stringify(body));

    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["jwks"],
    });
    const assets = inv.assets.filter((a) => a.discoverySources.includes("jwks"));
    expect(assets.length).toBeGreaterThanOrEqual(1);
    for (const a of assets) {
      expect(a.observationKind).toBe("DIRECTLY_OBSERVED");
      expect(a.assetType).toBe("public-key");
      expect(a.algorithm).toMatch(/RSA/i);
      for (const ev of a.evidence ?? []) {
        expect(ev.collectorId).toBe("jwks");
        expect(ev.collectionSourceKind).toBe(JWKS_COLLECTION_SOURCE_KIND);
        expect(ev.confidenceBand).toBe("jwks-public-parse");
        expect(ev.sharedProvenance?.sourceKind).toBe("automated_harness");
        expect(ev.sharedProvenance?.sourceKind).not.toBe("filesystem_jwks");
        expect(ev.sharedProvenance?.evidence.kind).toBe(JWKS_EVIDENCE_REF_KIND);
        expect(ev.contentFingerprint).toBe(fingerprintBytes(raw));
        expect(ev.notes?.some((n) => n.includes("jwkThumbprintSha256="))).toBe(
          true,
        );
        // File-bytes fingerprint distinct from RFC 7638 thumbprint notes.
        const thumbNote = ev.notes?.find((n) =>
          n.startsWith("jwkThumbprintSha256="),
        );
        expect(thumbNote).toBeTruthy();
        expect(thumbNote).not.toContain(ev.contentFingerprint!);
      }
    }
    const direct = await collectJwks(dir);
    assertNoJwksCanaries(collectC6ScanBlobs(direct));
    expect(filePath).toContain("keys.jwks");
  });

  it("AC-JWKS-02: public EC / OKP JWKS", async () => {
    const dir = tmpRoot("cri-jwks-02-");
    writeJwks(path.join(dir, "ec-okp.jwks"), ecOkpJwks());
    const direct = await collectJwks(dir);
    expect(direct.observations.length).toBeGreaterThanOrEqual(2);
    const algs = direct.observations.map((o) => o.asset.algorithm ?? "");
    expect(algs.some((a) => a.includes("P-256") || a.startsWith("EC"))).toBe(
      true,
    );
    expect(algs.some((a) => a.includes("Ed25519"))).toBe(true);
    const blob = JSON.stringify(direct);
    expect(blob).not.toMatch(/"d"\s*:/);
    assertNoJwksCanaries(collectC6ScanBlobs(direct));
  });

  it("AC-JWKS-03: mixed public + private → partial public + PRIVATE_JWK_REFUSED", async () => {
    const dir = tmpRoot("cri-jwks-03-");
    writeJwks(path.join(dir, "mixed.jwks"), mixedPublicPrivateJwks());
    const direct = await collectJwks(dir);
    expect(direct.observations.length).toBe(1);
    expect(
      direct.failures.some((f) => f.code === "PRIVATE_JWK_REFUSED"),
    ).toBe(true);
    assertNoJwksCanaries(collectC6ScanBlobs(direct));
  });

  it("AC-JWKS-04: private-only → whole-file refuse", async () => {
    const dir = tmpRoot("cri-jwks-04-");
    writeJwks(path.join(dir, "priv.jwks"), privateOnlyJwks());
    const direct = await collectJwks(dir);
    expect(direct.observations).toEqual([]);
    expect(
      direct.failures.some((f) => f.code === "PRIVATE_JWK_MATERIAL_REFUSED"),
    ).toBe(true);
    assertNoJwksCanaries(collectC6ScanBlobs(direct));
  });

  it("AC-JWKS-05: oct with k canary never emitted", async () => {
    const dir = tmpRoot("cri-jwks-05-");
    writeJwks(path.join(dir, "oct.jwks"), {
      keys: [publicRsaJwk(), octJwk()],
    });
    const direct = await collectJwks(dir);
    expect(direct.observations.length).toBe(1);
    expect(direct.failures.some((f) => f.code === "PRIVATE_JWK_REFUSED")).toBe(
      true,
    );
    assertNoJwksCanaries(collectC6ScanBlobs(direct));
  });

  it("AC-JWKS-06: corrupt JSON → MALFORMED_JWKS", async () => {
    const dir = tmpRoot("cri-jwks-06-");
    writeJwks(path.join(dir, "bad.jwks"), '{"keys":[');
    const direct = await collectJwks(dir);
    expect(direct.observations).toEqual([]);
    expect(direct.failures.some((f) => f.code === "MALFORMED_JWKS")).toBe(true);
  });

  it("AC-JWKS-07: oversized file → FILE_TOO_LARGE", async () => {
    const dir = tmpRoot("cri-jwks-07-");
    writeFileSync(path.join(dir, "huge.jwks"), Buffer.alloc(2_000_001, 0x41));
    const scope = buildDiscoveryScope({
      filesystemRoots: [dir],
      includeCollectors: ["jwks"],
      maxFileBytes: 2_000_000,
    });
    const direct = await jwksCollector.collect({
      scope,
      runId: "oversized",
      nowIso: new Date().toISOString(),
    });
    expect(direct.observations).toEqual([]);
    expect(direct.failures.some((f) => f.code === "FILE_TOO_LARGE")).toBe(true);
  });

  it("AC-JWKS-08a: keys.length 257 → KEYS_BUDGET (not first-256 ok)", async () => {
    const dir = tmpRoot("cri-jwks-08a-");
    writeJwks(path.join(dir, "many.jwks"), keysBudgetBombJwks(257));
    const direct = await collectJwks(dir);
    expect(direct.observations).toEqual([]);
    expect(direct.failures.some((f) => f.code === "KEYS_BUDGET")).toBe(true);
  });

  it("AC-JWKS-08b: nesting depth 17 → NESTING_BUDGET", async () => {
    const dir = tmpRoot("cri-jwks-08b-");
    writeJwks(path.join(dir, "deep.jwks"), nestingBombJson(17));
    const direct = await collectJwks(dir);
    // nesting bomb may fail sniff (no keys/kty in first 4k of deep nest starting with {a:{...}})
    // Force through parse API for exact budget code.
    const parsed = parseJwksPublicKeys(nestingBombJson(17));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.code).toBe("NESTING_BUDGET");
    void direct;
  });

  it("AC-JWKS-08c: string 65537 UTF-8 bytes → STRING_BUDGET", async () => {
    const parsed = parseJwksPublicKeys(stringBudgetBombJwks(65_537));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.code).toBe("STRING_BUDGET");
  });

  it(
    "AC-JWKS-08d: decode expansion → DECODE_TOO_LARGE",
    async () => {
      // Few large x5c base64 strings: each ≤65_536 chars, aggregate decode > 4_000_000.
      // Freeze wall-clock so this canary isolates B5 (not B7). COMPLETION-01:
      // use 64×64KiB chunks (same decode budget) to keep JSON smaller/faster on
      // slow CI while preserving DECODE_TOO_LARGE semantics; 60s timeout budget.
      const frozen = Date.now();
      vi.spyOn(Date, "now").mockReturnValue(frozen);
      try {
        const chunk = Buffer.alloc(49_152, 0xab).toString("base64"); // 49152 → 65536 b64
        expect(chunk.length).toBe(65_536);
        // 82 × 49152 ≈ 4.02MB decoded — budget is 4_000_000.
        const x5c = Array.from({ length: 82 }, () => chunk);
        const body = {
          keys: [publicRsaJwk({ x5c })],
        };
        const parsed = parseJwksPublicKeys(JSON.stringify(body));
        expect(parsed.ok).toBe(false);
        if (!parsed.ok) expect(parsed.code).toBe("DECODE_TOO_LARGE");
      } finally {
        vi.restoreAllMocks();
      }
    },
    60_000,
  );

  it("AC-JWKS-08e: >50000 nodes → PARSE_BUDGET", async () => {
    const parsed = parseJwksPublicKeys(nodeBudgetBombJson(25_001));
    expect(parsed.ok).toBe(false);
    if (!parsed.ok) expect(parsed.code).toBe("PARSE_BUDGET");
  });

  it("AC-JWKS-08f: wall-time budget enforced at walk checkpoints", async () => {
    // Pin is implemented (B7). Exercise checkpoint by stubbing Date.now.
    const realNow = Date.now;
    let calls = 0;
    const start = realNow();
    vi.spyOn(Date, "now").mockImplementation(() => {
      calls++;
      // After a few node visits, jump past 2000ms.
      if (calls > 5) return start + JWKS_PARSE_BUDGETS.maxDecodeMs + 1;
      return start;
    });
    try {
      const parsed = parseJwksPublicKeys(JSON.stringify(publicOnlyJwks()));
      // May succeed if parse finishes before enough Date.now checks — force larger walk.
      if (parsed.ok) {
        const big = keysBudgetBombJwks(200);
        const parsed2 = parseJwksPublicKeys(JSON.stringify(big));
        expect(parsed2.ok).toBe(false);
        if (!parsed2.ok) expect(parsed2.code).toBe("PARSE_TIMEOUT");
      } else {
        expect(parsed.code).toBe("PARSE_TIMEOUT");
      }
    } finally {
      vi.restoreAllMocks();
    }
  });

  it("AC-JWKS-09: alg spoof + alg=none honesty", async () => {
    const dir = tmpRoot("cri-jwks-09-");
    writeJwks(path.join(dir, "spoof.jwks"), {
      keys: [
        publicRsaJwk({ alg: "ES256", kid: "mismatch" }),
        publicRsaJwk({ alg: "none", kid: "none-alg", n: TINY_N(), e: "AQAB" }),
      ],
    });
    const direct = await collectJwks(dir);
    expect(direct.observations.length).toBe(2);
    const notes = direct.observations.flatMap((o) => o.asset.evidence[0]?.notes ?? []);
    expect(notes.some((n) => n === "ALG_KTY_MISMATCH")).toBe(true);
    expect(
      notes.some((n) => n.includes("algHonesty:declared-none-or-empty-no-upgrade")),
    ).toBe(true);
    // No invented PQ rows from labels.
    expect(JSON.stringify(direct)).not.toMatch(/ML-KEM|ML-DSA|FIPS 203/);
  });

  it("AC-JWKS-10: ambiguous member → whole-file AMBIGUOUS_JWK_STRUCTURE", async () => {
    const dir = tmpRoot("cri-jwks-10-");
    writeJwks(path.join(dir, "amb.jwks"), {
      keys: [
        {
          ...publicRsaJwk(),
          private_blob: { nested: "secret-looking" },
        },
      ],
    });
    const direct = await collectJwks(dir);
    expect(direct.observations).toEqual([]);
    expect(
      direct.failures.some((f) => f.code === "AMBIGUOUS_JWK_STRUCTURE"),
    ).toBe(true);
  });

  it("AC-JWKS-11: PEM private key renamed .jwks refused", async () => {
    const dir = tmpRoot("cri-jwks-11-");
    writeFileSync(path.join(dir, "evil.jwks"), FIXTURE_PRIVATE_KEY_PEM);
    const direct = await collectJwks(dir);
    expect(direct.observations).toEqual([]);
    expect(
      direct.failures.some((f) => f.code === "PRIVATE_KEY_MATERIAL_REFUSED"),
    ).toBe(true);
    assertNoJwksCanaries(collectC6ScanBlobs(direct));
  });

  it("AC-JWKS-12: jwks_uri/x5u embedded — zero HTTP egress", async () => {
    const dir = tmpRoot("cri-jwks-12-");
    let hits = 0;
    const server = createServer((_req, res) => {
      hits++;
      res.end("nope");
    });
    await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
    const addr = server.address();
    if (!addr || typeof addr === "string") throw new Error("no addr");
    const url = `http://127.0.0.1:${addr.port}/jwks`;
    const originalFetch = globalThis.fetch;
    globalThis.fetch = (async (..._args: unknown[]) => {
      hits++;
      throw new Error("fetch must not be called by jwks collector");
    }) as typeof fetch;
    try {
      writeJwks(path.join(dir, "remote.jwks"), {
        keys: [
          publicRsaJwk({
            x5u: url,
            kid: "with-x5u",
          }),
        ],
        jwks_uri: url,
      });
      const direct = await collectJwks(dir);
      expect(direct.observations.length).toBe(1);
      expect(
        direct.observations[0]?.asset.evidence[0]?.notes?.some((n) =>
          n.includes("x5uRecorded="),
        ),
      ).toBe(true);
      expect(hits).toBe(0);
    } finally {
      globalThis.fetch = originalFetch;
      await new Promise<void>((resolve, reject) =>
        server.close((err) => (err ? reject(err) : resolve())),
      );
    }
  });

  it("AC-JWKS-13: PEM cert + JWKS under same root — distinct collectors", async () => {
    const dir = tmpRoot("cri-jwks-13-");
    writeJwks(path.join(dir, "keys.jwks"), publicOnlyJwks());
    const lab = path.resolve("examples/discovery-lab/certs/rsa2048.crt");
    copyFileSync(lab, path.join(dir, "leaf.crt"));
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["jwks", "certificates"],
    });
    expect(inv.assets.some((a) => a.discoverySources.includes("jwks"))).toBe(
      true,
    );
    expect(
      inv.assets.some((a) => a.discoverySources.includes("certificates")),
    ).toBe(true);
  });

  it("AC-JWKS-14: PKCS#12 beside JWKS — separate collectors", async () => {
    const dir = tmpRoot("cri-jwks-14-");
    writeJwks(path.join(dir, "keys.jwks"), publicOnlyJwks());
    writeFileSync(path.join(dir, "box.p12"), Buffer.from("not-really-p12"));
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["jwks", "pkcs12"],
    });
    expect(inv.assets.some((a) => a.discoverySources.includes("jwks"))).toBe(
      true,
    );
    // pkcs12 may fail malformed — must not claim JWKS observations as pkcs12.
    for (const a of inv.assets) {
      if (a.discoverySources.includes("jwks")) {
        expect(a.discoverySources.includes("pkcs12")).toBe(false);
      }
    }
  });

  it("AC-JWKS-15: CANARY_JWKS_D_DO_NOT_EMIT absent from all C6 surfaces", async () => {
    const dir = tmpRoot("cri-jwks-15-");
    writeJwks(path.join(dir, "canary.jwks"), {
      keys: [privateRsaJwk({ d: CANARY_JWKS_D_DO_NOT_EMIT })],
    });
    const direct = await collectJwks(dir);
    assertNoJwksCanaries(collectC6ScanBlobs(direct));
  });

  it("AC-JWKS-16: C6 harness detects JWKS canary leak mutant", () => {
    const adapter = adapterFor("jwks");
    expect(adapter).toBeTruthy();
    const result = {
      collectorId: "jwks",
      observations: [
        {
          observationId: "mut",
          provisionalId: "mut",
          asset: {
            assetType: "public-key" as const,
            roles: ["digital-signature" as const],
            discoverySources: ["jwks"],
            observationKind: "DIRECTLY_OBSERVED" as const,
            quantumClassification: "UNKNOWN" as const,
            migrationPriority: 0,
            classificationReasons: [],
            evidence: [
              {
                collectorId: "jwks",
                collectorVersion: "0",
                runId: "r",
                observedAt: new Date().toISOString(),
                scopeId: "s",
                method: "jwks-public-parse",
                observationKind: "DIRECTLY_OBSERVED" as const,
                sourceReference: "/tmp/x.jwks",
                contentFingerprint: fingerprintBytes("x"),
                confidence: 0.9,
                notes: [CANARY_JWKS_D_DO_NOT_EMIT],
              },
            ],
          },
        },
      ],
      failures: [],
    };
    const finding = checkC6SecretSafety(adapter!, result);
    expect(finding.ok).toBe(false);
    expect(finding.detail).toMatch(/JWKS private d canary/i);
  });

  it("AC-JWKS-17: CBOM bridge does not invent dependsOn/runtime from JWKS", async () => {
    const dir = tmpRoot("cri-jwks-17-");
    writeJwks(path.join(dir, "keys.jwks"), publicOnlyJwks());
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["jwks"],
    });
    const cbom = discoveryInventoryToCbom(inv);
    const text = JSON.stringify(cbom);
    expect(text).not.toMatch(/"dependsOn"\s*:\s*\[[^\]]+"/);
    // Per-evidence only — no runtime CONFIRMED invent.
    expect(text).not.toMatch(/RUNTIME_USAGE_CONFIRMED/);
  });

  it("AC-JWKS-18: provenance guard refuses filesystem_jwks as sourceKind", () => {
    expect(() =>
      bridgeJwksSharedProvenance({
        observationId: "oid",
        executionId: "eid",
        collectorVersion: "0",
        sourceReference: "/tmp/x.jwks",
        contentFingerprint: fingerprintBytes("bytes"),
        observedAt: new Date().toISOString(),
        provenanceSourceKind: "filesystem_jwks" as "automated_harness",
      }),
    ).toThrow(/filesystem_jwks/);
  });

  it("AC-JWKS-19: __proto__ pollution → POLLUTION_REFUSED", async () => {
    const dir = tmpRoot("cri-jwks-19-");
    // Craft raw JSON with __proto__ key (JSON.stringify would drop it).
    writeFileSync(
      path.join(dir, "poll.jwks"),
      '{"keys":[{"kty":"RSA","n":"AQAB","e":"AQAB","__proto__":{"polluted":true}}]}',
    );
    const direct = await collectJwks(dir);
    expect(direct.observations).toEqual([]);
    expect(direct.failures.some((f) => f.code === "POLLUTION_REFUSED")).toBe(
      true,
    );
    // Integrity: Object prototype not polluted.
    expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
  });

  it("AC-JWKS-20: single pinned parse path (no dual-parser merge)", () => {
    const a = parseJwksPublicKeys(JSON.stringify(publicOnlyJwks()));
    const b = parseJwksPublicKeys(JSON.stringify(publicOnlyJwks()));
    expect(a).toEqual(b);
    expect(a.ok).toBe(true);
    // Documented pin is jwks-parse.ts recursive descent — no runtime JSON.parse / jose import.
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const src = require("node:fs").readFileSync(
      path.resolve("discovery/collectors/jwks-parse.ts"),
      "utf8",
    ) as string;
    const codeOnly = src
      .split("\n")
      .filter((l: string) => !l.trimStart().startsWith("*") && !l.trimStart().startsWith("//"))
      .join("\n");
    expect(codeOnly).not.toMatch(/\bJSON\.parse\s*\(/);
    expect(codeOnly).not.toMatch(/from\s+["']jose["']/);
  });

  it("IR-O5: single JWK object file accepted", async () => {
    const dir = tmpRoot("cri-jwks-single-");
    writeJwks(path.join(dir, "one.json"), publicRsaJwk());
    const direct = await collectJwks(dir);
    expect(direct.observations.length).toBe(1);
    expect(
      direct.observations[0]?.asset.evidence[0]?.notes?.some((n) =>
        n.includes("jwksForm=single-jwk"),
      ),
    ).toBe(true);
  });

  it("extension-only .json without JWKS shape is skipped (L3 content sniff)", async () => {
    const dir = tmpRoot("cri-jwks-sniff-");
    writeJwks(path.join(dir, "package.json"), { name: "demo", version: "1.0.0" });
    const direct = await collectJwks(dir);
    expect(direct.observations).toEqual([]);
    expect(direct.failures.some((f) => f.code === "NO_FILES")).toBe(true);
  });
});

function TINY_N(): string {
  return "sXZX5oFJ3XcMveFz9M2xqJ3kQn5kYw0pH7kqYw0pH7kqYw0pH7kqYw0pH7k";
}
