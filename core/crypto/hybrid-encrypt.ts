import { hkdf } from "@noble/hashes/hkdf.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { PHASE_META, type MigrationPhase } from "../policy-engine";
import { getProvider } from "../providers";
import { aesGcmDecrypt, aesGcmEncrypt, generateDek, generateNonce } from "./aead";
import { fromBase64, toBase64, utf8Encode } from "./encoding";
import { rsaOaepUnwrap, rsaOaepWrap } from "./rsa";
import {
  CryptoMigrationError,
  type HybridEnvelope,
  type HybridKeyring,
} from "./types";

function deriveWrappingKey(sharedSecret: Uint8Array): Uint8Array {
  return hkdf(
    sha256,
    sharedSecret,
    undefined,
    utf8Encode("pqmf/pq-dek-wrap/v1"),
    32,
  );
}

function packWrapped(nonce: Uint8Array, wrapped: Uint8Array): string {
  const out = new Uint8Array(nonce.length + wrapped.length);
  out.set(nonce, 0);
  out.set(wrapped, nonce.length);
  return toBase64(out);
}

function unpackWrapped(value: string): { nonce: Uint8Array; wrapped: Uint8Array } {
  const bytes = fromBase64(value);
  if (bytes.length < 13) {
    throw new CryptoMigrationError("Invalid wrapped DEK blob", "INVALID_ENVELOPE");
  }
  return { nonce: bytes.slice(0, 12), wrapped: bytes.slice(12) };
}

export function encryptHybrid(options: {
  plaintext: Uint8Array;
  keyring: HybridKeyring;
  phase: MigrationPhase;
  aad?: string;
}): HybridEnvelope {
  const { plaintext, keyring, phase, aad } = options;
  const meta = PHASE_META[phase];
  const dek = generateDek();
  const nonce = generateNonce();
  const aadBytes = aad ? utf8Encode(aad) : undefined;
  const ciphertext = aesGcmEncrypt(dek, nonce, plaintext, aadBytes);

  const envelope: HybridEnvelope = {
    v: 1,
    mode: phase,
    suite: {
      kem: keyring.kemId,
      rsaWrap: "RSA-OAEP-SHA256",
      aead: "AES-256-GCM",
    },
    ciphertext: toBase64(ciphertext),
    nonce: toBase64(nonce),
    aad,
    keyringId: keyring.id,
    createdAt: new Date().toISOString(),
  };

  if (meta.emitsRsaWrap) {
    envelope.rsaWrappedDek = toBase64(
      rsaOaepWrap(keyring.rsa.publicKeyPem, dek),
    );
  }

  if (meta.emitsPqWrap) {
    const kem = getProvider(keyring.providerId).kem(keyring.kemId);
    const { cipherText, sharedSecret } = kem.encapsulate(
      fromBase64(keyring.kem.publicKeyB64),
    );
    const wrappingKey = deriveWrappingKey(sharedSecret);
    const wrapNonce = generateNonce();
    const wrapped = aesGcmEncrypt(wrappingKey, wrapNonce, dek);
    envelope.pqCiphertext = toBase64(cipherText);
    envelope.pqWrappedDek = packWrapped(wrapNonce, wrapped);
  }

  return envelope;
}

function recoverDekWithRsa(
  envelope: HybridEnvelope,
  keyring: HybridKeyring,
): Uint8Array | null {
  if (!envelope.rsaWrappedDek) return null;
  try {
    return rsaOaepUnwrap(
      keyring.rsa.privateKeyPem,
      fromBase64(envelope.rsaWrappedDek),
    );
  } catch {
    return null;
  }
}

function recoverDekWithPq(
  envelope: HybridEnvelope,
  keyring: HybridKeyring,
): Uint8Array | null {
  if (!envelope.pqCiphertext || !envelope.pqWrappedDek) return null;
  try {
    const kem = getProvider(keyring.providerId).kem(keyring.kemId);
    const sharedSecret = kem.decapsulate(
      fromBase64(envelope.pqCiphertext),
      fromBase64(keyring.kem.secretKeyB64),
    );
    const wrappingKey = deriveWrappingKey(sharedSecret);
    const { nonce, wrapped } = unpackWrapped(envelope.pqWrappedDek);
    return aesGcmDecrypt(wrappingKey, nonce, wrapped);
  } catch {
    return null;
  }
}

export function decryptHybrid(options: {
  envelope: HybridEnvelope;
  keyring: HybridKeyring;
  prefer?: "rsa" | "pq" | "auto";
}): Uint8Array {
  const { envelope, keyring } = options;
  if (envelope.v !== 1) {
    throw new CryptoMigrationError("Unsupported envelope version", "INVALID_ENVELOPE");
  }

  // "rsa" / "pq" are exclusive force paths (no fallback). "auto" tries both.
  const prefer =
    options.prefer ??
    (envelope.mode === "pq-only" || envelope.mode === "pq-primary"
      ? "pq"
      : envelope.mode === "rsa-legacy"
        ? "rsa"
        : "auto");

  const order: Array<"rsa" | "pq"> =
    prefer === "rsa"
      ? ["rsa"]
      : prefer === "pq"
        ? ["pq"]
        : ["pq", "rsa"];

  let dek: Uint8Array | null = null;
  for (const path of order) {
    dek =
      path === "rsa"
        ? recoverDekWithRsa(envelope, keyring)
        : recoverDekWithPq(envelope, keyring);
    if (dek) break;
  }

  if (!dek) {
    throw new CryptoMigrationError(
      "Unable to recover DEK with available RSA/PQ paths",
      "DECRYPT_FAILED",
    );
  }

  try {
    return aesGcmDecrypt(
      dek,
      fromBase64(envelope.nonce),
      fromBase64(envelope.ciphertext),
      envelope.aad ? utf8Encode(envelope.aad) : undefined,
    );
  } catch {
    throw new CryptoMigrationError(
      "AES-GCM authentication failed after DEK recovery",
      "DECRYPT_FAILED",
    );
  }
}

export function inspectEnvelopePaths(envelope: HybridEnvelope) {
  return {
    hasRsaPath: Boolean(envelope.rsaWrappedDek),
    hasPqPath: Boolean(envelope.pqCiphertext && envelope.pqWrappedDek),
  };
}
