import { createHash } from "node:crypto";
import { hkdf } from "@noble/hashes/hkdf.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { utf8Encode, toBase64 } from "./encoding";

/**
 * Fixed hybrid-KEM combiner test vectors.
 * Spec intent (IETF hybrid-KEM spirit / SP 800-56C HKDF):
 *   shared = HKDF-SHA-256(IKM = ecdh || mlkem, info = domain||transcript)
 * Naive concatenation of shared secrets as a key is rejected.
 */

export const HYBRID_KEM_DOMAIN = "pqmf/hybrid-kem/x25519-mlkem/v1";

export interface HybridCombinerVector {
  id: string;
  ecdhSharedHex: string;
  mlkemSharedHex: string;
  transcriptHex: string;
  expectedSharedHex: string;
}

function combine(
  ecdhShared: Uint8Array,
  mlkemShared: Uint8Array,
  transcript: Uint8Array,
): Uint8Array {
  const ikm = new Uint8Array(ecdhShared.length + mlkemShared.length);
  ikm.set(ecdhShared, 0);
  ikm.set(mlkemShared, ecdhShared.length);
  return hkdf(
    sha256,
    ikm,
    undefined,
    utf8Encode(`${HYBRID_KEM_DOMAIN}|${toBase64(transcript)}`),
    32,
  );
}

function hex(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString("hex");
}

function fromHex(h: string): Uint8Array {
  return new Uint8Array(Buffer.from(h, "hex"));
}

/**
 * Deterministic vectors derived from fixed inputs (not secret material).
 * Prefer locked JSON under `gates/pqc-correctness/fixtures/hybrid-combiner.kat.json`
 * for gate/KAT verification (`verifyLockedHybridCombinerFixtures`).
 */
export function buildHybridCombinerVectors(): HybridCombinerVector[] {
  const cases = [
    {
      id: "vec-1",
      ecdh: createHash("sha256").update("ecdh-shared-1").digest(),
      mlkem: createHash("sha256").update("mlkem-shared-1").digest(),
      transcript: createHash("sha256").update("transcript-1").digest(),
    },
    {
      id: "vec-2",
      ecdh: createHash("sha256").update("ecdh-shared-2").digest(),
      mlkem: createHash("sha256").update("mlkem-shared-2").digest(),
      transcript: createHash("sha256").update("transcript-2").digest(),
    },
    {
      id: "vec-order-sensitivity",
      ecdh: createHash("sha256").update("A").digest(),
      mlkem: createHash("sha256").update("B").digest(),
      transcript: createHash("sha256").update("T").digest(),
    },
    {
      id: "vec-3-extra",
      ecdh: createHash("sha256").update("ecdh-shared-3").digest(),
      mlkem: createHash("sha256").update("mlkem-shared-3").digest(),
      transcript: createHash("sha256").update("transcript-3").digest(),
    },
  ];

  return cases.map((c) => ({
    id: c.id,
    ecdhSharedHex: hex(c.ecdh),
    mlkemSharedHex: hex(c.mlkem),
    transcriptHex: hex(c.transcript),
    expectedSharedHex: hex(combine(c.ecdh, c.mlkem, c.transcript)),
  }));
}

export function verifyHybridCombinerVector(v: HybridCombinerVector): boolean {
  const got = combine(
    fromHex(v.ecdhSharedHex),
    fromHex(v.mlkemSharedHex),
    fromHex(v.transcriptHex),
  );
  return hex(got) === v.expectedSharedHex;
}

/** Prove naive concat ≠ HKDF combiner output. */
export function naiveConcatDiffers(v: HybridCombinerVector): boolean {
  const ecdh = fromHex(v.ecdhSharedHex);
  const mlkem = fromHex(v.mlkemSharedHex);
  const naive = createHash("sha256")
    .update(Buffer.concat([Buffer.from(ecdh), Buffer.from(mlkem)]))
    .digest("hex");
  return naive !== v.expectedSharedHex;
}
