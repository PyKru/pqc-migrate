import { describe, expect, it } from "vitest";
import { runPqcSelfTests } from "../../core/crypto/self-tests";
import { runOfficialStyleKats } from "../../core/crypto/kats";
import {
  buildHybridCombinerVectors,
  naiveConcatDiffers,
  verifyHybridCombinerVector,
} from "../../core/crypto/hybrid-vectors";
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
  });

  it("locks hybrid combiner vectors and rejects naive concat", () => {
    const vectors = buildHybridCombinerVectors();
    expect(vectors.length).toBeGreaterThan(0);
    expect(vectors.every(verifyHybridCombinerVector)).toBe(true);
    expect(vectors.every(naiveConcatDiffers)).toBe(true);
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

  it("cross-path interop: encapsulate to HSM public key, decapsulate in HSM", () => {
    process.env.PQC_HSM_STORE_DIR = mkdtempSync(path.join(tmpdir(), "gate-pqc-hsm-"));
    const handle = hsmProvisionKey("gate-pqc");
    const pub = hsmPublicMaterial(handle);
    const bundle = createHsmProviderBundle(handle);
    const { cipherText, sharedSecret } = bundle.kem().encapsulate(pub.kemPublicKey);
    const ss = bundle.kem().decapsulate(cipherText, new Uint8Array());
    expect(Buffer.from(ss).equals(Buffer.from(sharedSecret))).toBe(true);
  });

  it("gate doc exists and is release-blocking", () => {
    const body = readFileSync(
      path.resolve(__dirname, "../../gates/pqc-correctness/GATE.md"),
      "utf8",
    );
    expect(body).toContain("Release-blocking for platform:** **yes");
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
