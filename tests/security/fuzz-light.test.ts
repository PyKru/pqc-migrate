import { describe, expect, it } from "vitest";
import {
  createHybridKeyring,
  encryptHybrid,
  decryptHybrid,
  utf8Encode,
  fromBase64,
  toBase64,
} from "../../core/crypto";

describe("security fuzz-light", () => {
  it("rejects random ciphertext mutations", () => {
    const keyring = createHybridKeyring();
    const envelope = encryptHybrid({
      plaintext: utf8Encode("fuzz-target"),
      keyring,
      phase: "hybrid-dual",
      aad: "fuzz",
    });
    const raw = Buffer.from(fromBase64(envelope.ciphertext));
    for (let i = 0; i < 16; i++) {
      const copy = Buffer.from(raw);
      copy[i % copy.length] = copy[i % copy.length]! ^ 0xff;
      const mutated = { ...envelope, ciphertext: toBase64(copy) };
      expect(() =>
        decryptHybrid({ envelope: mutated, keyring, prefer: "auto" }),
      ).toThrow();
    }
  });
});
