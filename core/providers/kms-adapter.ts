import { createHash, randomBytes } from "node:crypto";
import { getProvider } from "./noble-provider";
import type { KemId } from "./types";

/**
 * Cloud KMS-style adapter (local simulation).
 * Applications request wrap/unwrap by key alias — raw private keys are not returned.
 */
interface KmsKey {
  alias: string;
  kemId: KemId;
  publicKey: Uint8Array;
  secretKey: Uint8Array;
  createdAt: string;
}

const keys = new Map<string, KmsKey>();

export function kmsCreateKey(alias: string, kemId: KemId = "ML-KEM-768") {
  if (keys.has(alias)) throw new Error(`KMS alias already exists: ${alias}`);
  const { publicKey, secretKey } = getProvider().kem(kemId).keygen();
  keys.set(alias, {
    alias,
    kemId,
    publicKey,
    secretKey,
    createdAt: new Date().toISOString(),
  });
  return { alias, kemId, publicKey, createdAt: keys.get(alias)!.createdAt };
}

export function kmsDescribeKey(alias: string) {
  const key = keys.get(alias);
  if (!key) throw new Error(`Unknown KMS alias: ${alias}`);
  return {
    alias: key.alias,
    kemId: key.kemId,
    publicKey: key.publicKey,
    createdAt: key.createdAt,
    provider: "cloud-kms-simulated",
  };
}

export function kmsListAliases() {
  return [...keys.keys()];
}

/** Encapsulate to a KMS public key (caller-side). */
export function kmsEncapsulate(alias: string) {
  const key = keys.get(alias);
  if (!key) throw new Error(`Unknown KMS alias: ${alias}`);
  return getProvider().kem(key.kemId).encapsulate(key.publicKey);
}

/** Decapsulate inside the KMS boundary — secret key never leaves. */
export function kmsDecapsulate(alias: string, cipherText: Uint8Array) {
  const key = keys.get(alias);
  if (!key) throw new Error(`Unknown KMS alias: ${alias}`);
  return getProvider().kem(key.kemId).decapsulate(cipherText, key.secretKey);
}

export function kmsAuditId(alias: string, op: string) {
  return createHash("sha256")
    .update(`${alias}:${op}:${randomBytes(8).toString("hex")}`)
    .digest("hex")
    .slice(0, 16);
}
