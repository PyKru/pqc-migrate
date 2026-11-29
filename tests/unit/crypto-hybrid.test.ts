import { describe, expect, it } from "vitest";
import {
  createHybridKeyring,
  decryptHybrid,
  encryptHybrid,
  inspectEnvelopePaths,
  signHybrid,
  utf8Encode,
  verifyHybrid,
} from "../../core/crypto";

describe("hybrid crypto engine", () => {
  it("round-trips hybrid-dual with both RSA and PQ unwrap paths", () => {
    const keyring = createHybridKeyring();
    const message = utf8Encode("confidential enterprise record");
    const envelope = encryptHybrid({
      plaintext: message,
      keyring,
      phase: "hybrid-dual",
      aad: "test",
    });
    const paths = inspectEnvelopePaths(envelope);
    expect(paths.hasRsaPath).toBe(true);
    expect(paths.hasPqPath).toBe(true);

    expect(
      Buffer.from(decryptHybrid({ envelope, keyring, prefer: "rsa" })),
    ).toEqual(Buffer.from(message));
    expect(
      Buffer.from(decryptHybrid({ envelope, keyring, prefer: "pq" })),
    ).toEqual(Buffer.from(message));
  });

  it("pq-only omits RSA wrap path", () => {
    const keyring = createHybridKeyring();
    const envelope = encryptHybrid({
      plaintext: utf8Encode("pq only"),
      keyring,
      phase: "pq-only",
    });
    expect(inspectEnvelopePaths(envelope).hasRsaPath).toBe(false);
    expect(inspectEnvelopePaths(envelope).hasPqPath).toBe(true);
    expect(
      Buffer.from(decryptHybrid({ envelope, keyring, prefer: "pq" })).toString(),
    ).toBe("pq only");
  });

  it("dual-signs and verifies with either algorithm", () => {
    const keyring = createHybridKeyring();
    const message = utf8Encode("release attestation");
    const signature = signHybrid({
      message,
      keyring,
      phase: "hybrid-dual",
    });
    expect(signature.rsaSignature).toBeTruthy();
    expect(signature.pqSignature).toBeTruthy();
    expect(
      verifyHybrid({ message, signature, keyring, require: "both" }).valid,
    ).toBe(true);
  });
});
