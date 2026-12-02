import { describe, expect, it } from "vitest";
import { runPqcSelfTests } from "../../core/crypto/self-tests";
import { runOfficialStyleKats } from "../../core/crypto/kats";
import {
  buildHybridCombinerVectors,
  naiveConcatDiffers,
  verifyHybridCombinerVector,
} from "../../core/crypto/hybrid-vectors";
import {
  assertKatFixtureFloors,
  loadCrossProviderCells,
  loadKatManifest,
  loadLockedHybridCombinerVectors,
  verifyLockedHybridCombinerFixtures,
  verifyMlDsaDeterministicFixtures,
  verifyMlKemDeterministicFixtures,
} from "../../core/crypto/kat-fixtures";
import { PQC_KAT_FLOOR } from "../../core/crypto/kat-floor";
import {
  createHybridKeyring,
  encryptHybrid,
  decryptHybrid,
  utf8Encode,
  utf8Decode,
} from "../../core/crypto";
import {
  hsmProvisionKey,
  hsmPublicMaterial,
  createHsmProviderBundle,
} from "../../core/providers/hsm-adapter";
import { getProvider } from "../../core/providers";
import type { KemId } from "../../core/providers/types";
import { opensslPqInteropCell } from "../../core/providers/openssl-provider";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { readFileSync } from "node:fs";

describe("gate:pqc-correctness", () => {
  it("self-tests and KATs pass", () => {
    const self = runPqcSelfTests();
    expect(self.passed).toBe(true);
    const kats = runOfficialStyleKats();
    expect(kats.passed).toBe(true);
    expect(kats.cases.length).toBeGreaterThanOrEqual(
      PQC_KAT_FLOOR.officialStyleKatCases,
    );
  });

  it("locks hybrid combiner vectors and rejects naive concat", () => {
    const vectors = buildHybridCombinerVectors();
    expect(vectors.length).toBeGreaterThanOrEqual(
      PQC_KAT_FLOOR.hybridCombinerVectors,
    );
    expect(vectors.every(verifyHybridCombinerVector)).toBe(true);
    expect(vectors.every(naiveConcatDiffers)).toBe(true);

    const locked = loadLockedHybridCombinerVectors();
    expect(locked.length).toBeGreaterThanOrEqual(
      PQC_KAT_FLOOR.hybridCombinerVectors,
    );
    expect(locked.every(verifyHybridCombinerVector)).toBe(true);
    expect(verifyLockedHybridCombinerFixtures().every((c) => c.passed)).toBe(
      true,
    );
  });

  it("locks deterministic ML-KEM / ML-DSA KAT fixtures for all parameter sets", () => {
    const kem = verifyMlKemDeterministicFixtures();
    const dsa = verifyMlDsaDeterministicFixtures();
    expect(kem).toHaveLength(PQC_KAT_FLOOR.deterministicKemKats);
    expect(dsa).toHaveLength(PQC_KAT_FLOOR.deterministicDsaKats);
    expect(kem.every((c) => c.passed)).toBe(true);
    expect(dsa.every((c) => c.passed)).toBe(true);
    expect(kem.map((c) => c.id)).toEqual([
      "FIPS-203-ML-KEM-512-deterministic",
      "FIPS-203-ML-KEM-768-deterministic",
      "FIPS-203-ML-KEM-1024-deterministic",
    ]);
    expect(dsa.map((c) => c.id)).toEqual([
      "FIPS-204-ML-DSA-44-deterministic",
      "FIPS-204-ML-DSA-65-deterministic",
      "FIPS-204-ML-DSA-87-deterministic",
    ]);
  });

  it("hybrid prefer rsa|pq exclusive modes round-trip", () => {
    const keyring = createHybridKeyring();
    const envelope = encryptHybrid({
      plaintext: utf8Encode("gate-pqc"),
      keyring,
      phase: "hybrid-dual",
    });
    expect(
      utf8Decode(decryptHybrid({ envelope, keyring, prefer: "rsa" })),
    ).toBe("gate-pqc");
    expect(
      utf8Decode(decryptHybrid({ envelope, keyring, prefer: "pq" })),
    ).toBe("gate-pqc");
  });

  it("cross-path interop: noble encapsulate → sealed-HSM decapsulate for all ML-KEM sizes", () => {
    process.env.PQC_HSM_STORE_DIR = mkdtempSync(
      path.join(tmpdir(), "gate-pqc-hsm-"),
    );
    const noble = getProvider();
    for (const kemId of [
      "ML-KEM-512",
      "ML-KEM-768",
      "ML-KEM-1024",
    ] as KemId[]) {
      const handle = hsmProvisionKey(`gate-pqc-${kemId}`, kemId);
      const pub = hsmPublicMaterial(handle);
      expect(pub.kemId).toBe(kemId);
      const bundle = createHsmProviderBundle(handle);
      const { cipherText, sharedSecret } = noble
        .kem(kemId)
        .encapsulate(pub.kemPublicKey);
      const ss = bundle.kem().decapsulate(cipherText, new Uint8Array());
      expect(Buffer.from(ss).equals(Buffer.from(sharedSecret))).toBe(true);
    }
  });

  it("cross-provider cell fixture lists required gate cells (L-PQC-02)", () => {
    const cells = loadCrossProviderCells();
    const required = cells.filter((c) => c.requiredInGate);
    expect(required.length).toBeGreaterThanOrEqual(
      PQC_KAT_FLOOR.requiredCrossProviderGateCells,
    );
    expect(required.map((c) => c.id).sort()).toEqual(
      [
        "noble-hsm-kem-512",
        "noble-hsm-kem-768",
        "noble-hsm-kem-1024",
        "openssl-pq-interop",
      ].sort(),
    );
    const floors = assertKatFixtureFloors([
      ...verifyMlKemDeterministicFixtures(),
      ...verifyMlDsaDeterministicFixtures(),
      ...verifyLockedHybridCombinerFixtures(),
    ]);
    expect(floors.passed).toBe(true);
    const manifest = loadKatManifest();
    expect(manifest.honesty.some((h) => /≠ FIPS/i.test(h))).toBe(true);
  });

  it("gate doc exists and is release-blocking", () => {
    const body = readFileSync(
      path.resolve(__dirname, "../../gates/pqc-correctness/GATE.md"),
      "utf8",
    );
    expect(body).toContain("Release-blocking for platform:** **yes");
    expect(body).toContain("fixtures/");
  });

  it("optional OpenSSL PQ interop cell soft-skips or reports detection (L-PQC-02)", () => {
    const cell = opensslPqInteropCell();
    expect(cell.id).toBe("openssl-pq-interop");
    expect(cell.nobleKemOk).toBe(true);
    expect(["skipped", "detected", "pass", "fail"]).toContain(cell.status);
    expect(cell.executedThroughOpenSsl === true ? cell.status === "pass" : true).toBe(
      true,
    );
    if (!cell.openSslPqPresent) {
      expect(cell.status).toBe("skipped");
      expect(cell.executedThroughOpenSsl).not.toBe(true);
    } else if (!cell.executedThroughOpenSsl) {
      expect(["detected", "skipped"]).toContain(cell.status);
    }
  });
});
