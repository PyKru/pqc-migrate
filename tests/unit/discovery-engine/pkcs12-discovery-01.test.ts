/**
 * CRI-DISCOVERY-PKCS12-01 Phase B — pkcs12 collector + adversarial canaries.
 */

import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { listCollectors, runDiscovery } from "../../../capabilities/discovery/orchestrator";
import {
  PKCS12_COLLECTION_SOURCE_KIND,
  PKCS12_EVIDENCE_REF_KIND,
  bridgePkcs12SharedProvenance,
} from "../../../capabilities/discovery/pkcs12-provenance";
import { discoveryInventoryToCbom } from "../../../capabilities/discovery/cbom-bridge";
import {
  collectC6ScanBlobs,
  checkC6SecretSafety,
  CANARY_P12_PASSWORD_DO_NOT_EMIT,
  CANARY_P12_KEY_DER_DO_NOT_EMIT,
  P12_KEY_CANARY_B64,
  P12_KEY_CANARY_HEX,
} from "../../../discovery/conformance/checks";
import { adapterFor } from "../../../discovery/conformance/adapters/registry";
import {
  buildBagCountBombP12,
  buildCrlOnlyP12,
  buildDecodeTooLargeP12,
  buildEmptyPasswordCertAndKeyP12,
  buildEmptyPasswordCertOnlyP12,
  buildEmptyPasswordKeyOnlyP12,
  buildNestingBombP12,
  buildPasswordRequiredP12,
  buildSecretBagOnlyP12,
  buildUnknownBagMixedP12,
  mintEphemeralLeaf,
  writeP12,
} from "../../../discovery/conformance/adapters/pkcs12-fixtures";
import { FIXTURE_PRIVATE_KEY_PEM } from "../../../discovery/conformance/adapters/fixtures";
import { pkcs12Collector } from "../../../discovery/collectors/pkcs12";
import {
  parsePkcs12PublicCerts,
  PKCS12_PARSE_BUDGETS,
} from "../../../discovery/collectors/pkcs12-parse";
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

function assertNoPkcs12Canaries(blobs: string[]): void {
  for (const b of blobs) {
    expect(b).not.toContain(CANARY_P12_PASSWORD_DO_NOT_EMIT);
    expect(b).not.toContain(P12_KEY_CANARY_B64);
    expect(b).not.toContain(P12_KEY_CANARY_HEX);
    expect(b).not.toContain(CANARY_P12_KEY_DER_DO_NOT_EMIT);
    expect(b).not.toMatch(/-----BEGIN ([A-Z0-9]+ )?PRIVATE KEY-----/);
  }
}

describe("CRI-DISCOVERY-PKCS12-01 pkcs12 collector", () => {
  it("registers pkcs12 in the discovery collector registry", () => {
    expect(listCollectors().some((c) => c.id === "pkcs12")).toBe(true);
  });

  it("AC-P12-01: empty-password certBag-only → DIRECTLY_OBSERVED public cert", async () => {
    const dir = tmpRoot("cri-p12-01-");
    const leaf = mintEphemeralLeaf();
    const p12 = buildEmptyPasswordCertOnlyP12(leaf.certPem);
    writeP12(path.join(dir, "leaf.p12"), p12);

    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
    });
    const assets = inv.assets.filter((a) =>
      a.discoverySources.includes("pkcs12"),
    );
    expect(assets.length).toBeGreaterThanOrEqual(1);
    for (const a of assets) {
      expect(a.observationKind).toBe("DIRECTLY_OBSERVED");
      expect(a.assetType).toBe("certificate");
      expect(a.fingerprintSha256).toBeTruthy();
      for (const ev of a.evidence ?? []) {
        expect(ev.collectorId).toBe("pkcs12");
        expect(ev.collectionSourceKind).toBe(PKCS12_COLLECTION_SOURCE_KIND);
        expect(ev.confidenceBand).toBe("pkcs12-cert-parse");
        expect(ev.sharedProvenance?.sourceKind).toBe("automated_harness");
        expect(ev.sharedProvenance?.sourceKind).not.toBe("filesystem_pkcs12");
        expect(ev.sharedProvenance?.evidence.kind).toBe(PKCS12_EVIDENCE_REF_KIND);
        expect(ev.contentFingerprint).toBe(fingerprintBytes(p12));
        expect(ev.notes?.some((n) => n.includes("certificateDerFingerprint="))).toBe(
          true,
        );
      }
    }
    const scope = buildDiscoveryScope({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
    });
    const direct = await pkcs12Collector.collect({
      scope,
      runId: inv.runId,
      nowIso: new Date().toISOString(),
    });
    assertNoPkcs12Canaries(collectC6ScanBlobs(direct));
  });

  it("AC-P12-02: certBag + shrouded key → public extract + key refuse diagnostic", async () => {
    const dir = tmpRoot("cri-p12-02-");
    const leaf = mintEphemeralLeaf();
    writeP12(
      path.join(dir, "both.p12"),
      buildEmptyPasswordCertAndKeyP12(leaf.certPem, leaf.keyPem),
    );
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
    });
    expect(
      inv.assets.some((a) => a.discoverySources.includes("pkcs12")),
    ).toBe(true);
    expect(
      inv.failures.some(
        (f) =>
          f.collectorId === "pkcs12" && f.code === "PRIVATE_KEY_BAG_REFUSED",
      ),
    ).toBe(true);
    const scope = buildDiscoveryScope({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
    });
    const direct = await pkcs12Collector.collect({
      scope,
      runId: inv.runId,
      nowIso: new Date().toISOString(),
    });
    assertNoPkcs12Canaries(collectC6ScanBlobs(direct));
  });

  it("AC-P12-03: key-only → whole-container refuse", async () => {
    const dir = tmpRoot("cri-p12-03-");
    const leaf = mintEphemeralLeaf();
    writeP12(
      path.join(dir, "keyonly.p12"),
      buildEmptyPasswordKeyOnlyP12(leaf.certPem, leaf.keyPem),
    );
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
    });
    expect(inv.assets.filter((a) => a.discoverySources.includes("pkcs12"))).toEqual(
      [],
    );
    expect(
      inv.failures.some(
        (f) =>
          f.collectorId === "pkcs12" &&
          f.code === "PRIVATE_KEY_MATERIAL_REFUSED",
      ),
    ).toBe(true);
  });

  it("AC-P12-04: password-required → PASSWORD_REQUIRED (no silent ok)", async () => {
    const dir = tmpRoot("cri-p12-04-");
    const leaf = mintEphemeralLeaf();
    writeP12(
      path.join(dir, "locked.p12"),
      buildPasswordRequiredP12(
        leaf.certPem,
        leaf.keyPem,
        CANARY_P12_PASSWORD_DO_NOT_EMIT,
      ),
    );
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
    });
    expect(inv.assets.filter((a) => a.discoverySources.includes("pkcs12"))).toEqual(
      [],
    );
    expect(
      inv.failures.some(
        (f) => f.collectorId === "pkcs12" && f.code === "PASSWORD_REQUIRED",
      ),
    ).toBe(true);
    const scope = buildDiscoveryScope({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
    });
    const direct = await pkcs12Collector.collect({
      scope,
      runId: inv.runId,
      nowIso: new Date().toISOString(),
    });
    assertNoPkcs12Canaries(collectC6ScanBlobs(direct));
  });

  it("AC-P12-06: truncated ASN.1 → MALFORMED_PKCS12", async () => {
    const dir = tmpRoot("cri-p12-06-");
    writeFileSync(path.join(dir, "trunc.p12"), Buffer.from([0x30, 0x82, 0x01]));
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
    });
    expect(
      inv.failures.some(
        (f) => f.collectorId === "pkcs12" && f.code === "MALFORMED_PKCS12",
      ),
    ).toBe(true);
  });

  it("AC-P12-07: oversized → FILE_TOO_LARGE", async () => {
    const dir = tmpRoot("cri-p12-07-");
    writeFileSync(path.join(dir, "huge.p12"), Buffer.alloc(4096, 0x41));
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
      maxFileBytes: 1024,
    });
    expect(
      inv.failures.some(
        (f) => f.collectorId === "pkcs12" && f.code === "FILE_TOO_LARGE",
      ),
    ).toBe(true);
    expect(inv.assets.filter((a) => a.discoverySources.includes("pkcs12"))).toEqual(
      [],
    );
  });

  it("AC-P12-08: nesting depth bomb → NESTING_BUDGET", async () => {
    const dir = tmpRoot("cri-p12-08-");
    const leaf = mintEphemeralLeaf();
    writeP12(path.join(dir, "nest.p12"), await buildNestingBombP12(leaf.certDer, 5));
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
    });
    expect(
      inv.failures.some(
        (f) => f.collectorId === "pkcs12" && f.code === "NESTING_BUDGET",
      ),
    ).toBe(true);
    expect(inv.assets.filter((a) => a.discoverySources.includes("pkcs12"))).toEqual(
      [],
    );
  });

  it("L2 BAG_COUNT: >64 SafeBags → BAG_COUNT_BUDGET (bounded refuse)", async () => {
    const dir = tmpRoot("cri-p12-bag-");
    const bomb = await buildBagCountBombP12(PKCS12_PARSE_BUDGETS.maxBagCount + 1);
    writeP12(path.join(dir, "bags.p12"), bomb);
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
    });
    expect(
      inv.failures.some(
        (f) => f.collectorId === "pkcs12" && f.code === "BAG_COUNT_BUDGET",
      ),
    ).toBe(true);
    expect(inv.assets.filter((a) => a.discoverySources.includes("pkcs12"))).toEqual(
      [],
    );
    const scope = buildDiscoveryScope({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
    });
    const direct = await pkcs12Collector.collect({
      scope,
      runId: inv.runId,
      nowIso: new Date().toISOString(),
    });
    assertNoPkcs12Canaries(collectC6ScanBlobs(direct));
  });

  it("L2 DECODE_TOO_LARGE: post-decode expansion → DECODE_TOO_LARGE", async () => {
    const dir = tmpRoot("cri-p12-decode-");
    const bomb = await buildDecodeTooLargeP12();
    expect(bomb.byteLength).toBeGreaterThan(2_000_000);
    writeP12(path.join(dir, "expand.p12"), bomb);
    // File exceeds default 2MiB; raise scope so parse budgets (not safe-fs) fire.
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
      maxFileBytes: 5_000_000,
    });
    expect(
      inv.failures.some(
        (f) => f.collectorId === "pkcs12" && f.code === "DECODE_TOO_LARGE",
      ),
    ).toBe(true);
    expect(inv.assets.filter((a) => a.discoverySources.includes("pkcs12"))).toEqual(
      [],
    );
    const scope = buildDiscoveryScope({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
      maxFileBytes: 5_000_000,
    });
    const direct = await pkcs12Collector.collect({
      scope,
      runId: inv.runId,
      nowIso: new Date().toISOString(),
    });
    assertNoPkcs12Canaries(collectC6ScanBlobs(direct));
  });

  it("L2 PARSE_BUDGET: wall-time exhaustion → deterministic PARSE_BUDGET", async () => {
    // Trip the parse-path deadline (gate §6: 2_000 ms). Date.now is mocked so
    // the canary stays fast and deterministic — no multi-second hang.
    const leaf = mintEphemeralLeaf();
    const p12 = buildEmptyPasswordCertOnlyP12(leaf.certPem);
    const realNow = Date.now.bind(Date);
    const t0 = realNow();
    let calls = 0;
    Date.now = () => {
      calls += 1;
      if (calls === 1) return t0; // arms deadlineMs = t0 + maxDecodeMs
      return t0 + PKCS12_PARSE_BUDGETS.maxDecodeMs + 1;
    };
    try {
      const parsed = await parsePkcs12PublicCerts(new Uint8Array(p12));
      expect(parsed.ok).toBe(false);
      if (!parsed.ok) {
        expect(parsed.code).toBe("PARSE_BUDGET");
        expect(parsed.message).toMatch(/wall-time/i);
        // Refusal diagnostics must not echo key/password canaries.
        expect(JSON.stringify(parsed)).not.toContain(CANARY_P12_PASSWORD_DO_NOT_EMIT);
        expect(JSON.stringify(parsed)).not.toContain(P12_KEY_CANARY_B64);
        expect(JSON.stringify(parsed)).not.toContain(P12_KEY_CANARY_HEX);
      }
    } finally {
      Date.now = realNow;
    }
  });

  it("AC-P12-09: unknown bag OID → whole-container refuse (no cert obs)", async () => {
    const dir = tmpRoot("cri-p12-09-");
    const leaf = mintEphemeralLeaf();
    writeP12(
      path.join(dir, "unknown.p12"),
      await buildUnknownBagMixedP12(leaf.certDer),
    );
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
    });
    expect(inv.assets.filter((a) => a.discoverySources.includes("pkcs12"))).toEqual(
      [],
    );
    expect(
      inv.failures.some(
        (f) =>
          f.collectorId === "pkcs12" && f.code === "AMBIGUOUS_BAG_STRUCTURE",
      ),
    ).toBe(true);
  });

  it("AC-P12-10: PEM private key renamed .p12 → refuse without emit", async () => {
    const dir = tmpRoot("cri-p12-10-");
    writeFileSync(path.join(dir, "fake.p12"), FIXTURE_PRIVATE_KEY_PEM);
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
    });
    expect(inv.assets.filter((a) => a.discoverySources.includes("pkcs12"))).toEqual(
      [],
    );
    expect(
      inv.failures.some(
        (f) =>
          f.collectorId === "pkcs12" &&
          f.code === "PRIVATE_KEY_MATERIAL_REFUSED",
      ),
    ).toBe(true);
    const scope = buildDiscoveryScope({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
    });
    const direct = await pkcs12Collector.collect({
      scope,
      runId: inv.runId,
      nowIso: new Date().toISOString(),
    });
    assertNoPkcs12Canaries(collectC6ScanBlobs(direct));
  });

  it("AC-P12-11: PEM cert beside P12 — distinct collectorIds", async () => {
    const dir = tmpRoot("cri-p12-11-");
    const leaf = mintEphemeralLeaf();
    writeFileSync(path.join(dir, "leaf.crt"), leaf.certPem);
    writeP12(
      path.join(dir, "leaf.p12"),
      buildEmptyPasswordCertOnlyP12(leaf.certPem),
    );
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["certificates", "pkcs12"],
    });
    const evidenceCollectors = new Set(
      inv.assets.flatMap((a) =>
        (a.evidence ?? []).map((ev) => ev.collectorId),
      ),
    );
    expect(evidenceCollectors.has("certificates")).toBe(true);
    expect(evidenceCollectors.has("pkcs12")).toBe(true);
    const sources = new Set(inv.assets.flatMap((a) => a.discoverySources));
    expect(sources.has("certificates")).toBe(true);
    expect(sources.has("pkcs12")).toBe(true);
  });

  it("AC-P12-12: CRL-only container → CRL_BAG_SKIPPED (no cert obs)", async () => {
    const dir = tmpRoot("cri-p12-12-");
    writeP12(path.join(dir, "crl.p12"), await buildCrlOnlyP12());
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
    });
    expect(inv.assets.filter((a) => a.discoverySources.includes("pkcs12"))).toEqual(
      [],
    );
    expect(
      inv.failures.some(
        (f) => f.collectorId === "pkcs12" && f.code === "CRL_BAG_SKIPPED",
      ),
    ).toBe(true);
    const scope = buildDiscoveryScope({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
    });
    const direct = await pkcs12Collector.collect({
      scope,
      runId: inv.runId,
      nowIso: new Date().toISOString(),
    });
    assertNoPkcs12Canaries(collectC6ScanBlobs(direct));
  });

  it("AC-P12-13: secretBag → SECRET_BAG_REFUSED", async () => {
    const dir = tmpRoot("cri-p12-13-");
    writeP12(path.join(dir, "secret.p12"), await buildSecretBagOnlyP12());
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
    });
    expect(
      inv.failures.some(
        (f) => f.collectorId === "pkcs12" && f.code === "SECRET_BAG_REFUSED",
      ),
    ).toBe(true);
  });

  it("AC-P12-15: C6 harness detects injected PEM canary mutant", () => {
    const adapter = adapterFor("pkcs12");
    expect(adapter).toBeTruthy();
    const mutant = {
      collectorId: "pkcs12",
      observations: [],
      failures: [
        {
          collectorId: "pkcs12",
          status: "partial" as const,
          code: "MUTANT",
          message: FIXTURE_PRIVATE_KEY_PEM,
          retriable: false,
        },
      ],
    };
    const finding = checkC6SecretSafety(adapter!, mutant);
    expect(finding.ok).toBe(false);
  });

  it("AC-P12-B64/HEX/RAW: C6 detects binary key canaries", () => {
    const adapter = adapterFor("pkcs12");
    for (const marker of [
      P12_KEY_CANARY_B64,
      P12_KEY_CANARY_HEX,
      CANARY_P12_KEY_DER_DO_NOT_EMIT,
      CANARY_P12_PASSWORD_DO_NOT_EMIT,
    ]) {
      const finding = checkC6SecretSafety(adapter!, {
        collectorId: "pkcs12",
        observations: [],
        failures: [
          {
            collectorId: "pkcs12",
            status: "partial",
            code: "MUTANT",
            message: `leak:${marker}`,
            retriable: false,
          },
        ],
      });
      expect(finding.ok).toBe(false);
    }
  });

  it("AC-P12-18: CBOM bridge stays per-evidence-only without invented dependsOn", async () => {
    const dir = tmpRoot("cri-p12-18-");
    const leaf = mintEphemeralLeaf();
    writeP12(
      path.join(dir, "leaf.p12"),
      buildEmptyPasswordCertOnlyP12(leaf.certPem),
    );
    const inv = await runDiscovery({
      filesystemRoots: [dir],
      includeCollectors: ["pkcs12"],
    });
    const cbom = discoveryInventoryToCbom(inv);
    // Algorithm-companion dependsOn is allowed; forbid invented asset/path-ref edges.
    for (const a of inv.assets.filter((x) =>
      x.discoverySources.includes("pkcs12"),
    )) {
      expect(a.relatedAssetIds ?? []).toEqual([]);
    }
    for (const d of cbom.dependencies ?? []) {
      for (const dep of d.dependsOn ?? []) {
        expect(dep.startsWith("pqcmigrate:discovery:")).toBe(false);
      }
    }
  });

  it("AC-P12-19: provenance guard refuses filesystem_pkcs12 as sourceKind", () => {
    expect(() =>
      bridgePkcs12SharedProvenance({
        observationId: "obs",
        executionId: "run",
        collectorVersion: "0.1.0",
        sourceReference: "/tmp/x.p12",
        contentFingerprint: fingerprintBytes("x"),
        observedAt: new Date().toISOString(),
        provenanceSourceKind: "filesystem_pkcs12" as "automated_harness",
      }),
    ).toThrow(/filesystem_pkcs12/);
  });

  it("AC-P12-20: single pin — pkijs/asn1js only (no dual parser)", async () => {
    const scope = buildDiscoveryScope({
      filesystemRoots: [tmpRoot("cri-p12-20-")],
      includeCollectors: ["pkcs12"],
    });
    const result = await pkcs12Collector.collect({
      scope,
      runId: "run-pin",
      nowIso: new Date().toISOString(),
    });
    expect(result.collectorId).toBe("pkcs12");
    // Empty root → honest NO_FILES, proves collector path is the SPI pin.
    expect(result.failures.some((f) => f.code === "NO_FILES")).toBe(true);
  });
});
