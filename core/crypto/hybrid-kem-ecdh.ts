import { hkdf } from "@noble/hashes/hkdf.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { x25519 } from "@noble/curves/ed25519.js";
import { randomBytes } from "node:crypto";
import { getProvider, type KemId } from "../providers";
import { toBase64, fromBase64, utf8Encode } from "./encoding";
import { HYBRID_KEM_DOMAIN } from "./hybrid-vectors";

/**
 * Hybrid key establishment: X25519 ECDH + ML-KEM.
 *
 * Combiner follows the spirit of IETF hybrid-KEM guidance:
 *   shared = HKDF-SHA-256(IKM = ecdh || mlkem, info = domain separator)
 * This is NOT naive concatenation used as a key by itself.
 */
export interface HybridKemCiphertext {
  v: 1;
  kem: KemId;
  classical: "X25519";
  ecdhPublicKeyB64: string;
  mlkemCipherTextB64: string;
}

export interface HybridKemKeyPair {
  ecdhPublicKey: Uint8Array;
  ecdhSecretKey: Uint8Array;
  mlkemPublicKey: Uint8Array;
  mlkemSecretKey: Uint8Array;
  kemId: KemId;
}

export function generateHybridKemKeyPair(
  kemId: KemId = "ML-KEM-768",
): HybridKemKeyPair {
  const ecdhSecretKey = randomBytes(32);
  const ecdhPublicKey = x25519.getPublicKey(ecdhSecretKey);
  const mlkem = getProvider().kem(kemId).keygen();
  return {
    ecdhPublicKey,
    ecdhSecretKey,
    mlkemPublicKey: mlkem.publicKey,
    mlkemSecretKey: mlkem.secretKey,
    kemId,
  };
}

function combineSecrets(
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
    // Bind classical ephemeral + ML-KEM ciphertext into the info/transcript.
    utf8Encode(`${HYBRID_KEM_DOMAIN}|` + toBase64(transcript)),
    32,
  );
}

export function hybridKemEncapsulate(options: {
  recipientEcdhPublicKey: Uint8Array;
  recipientMlkemPublicKey: Uint8Array;
  kemId?: KemId;
}): { ciphertext: HybridKemCiphertext; sharedSecret: Uint8Array } {
  const kemId = options.kemId ?? "ML-KEM-768";
  const ephSecret = randomBytes(32);
  const ephPublic = x25519.getPublicKey(ephSecret);
  const ecdhShared = x25519.getSharedSecret(ephSecret, options.recipientEcdhPublicKey);

  const { cipherText, sharedSecret: mlkemShared } = getProvider()
    .kem(kemId)
    .encapsulate(options.recipientMlkemPublicKey);

  const transcript = new Uint8Array(ephPublic.length + cipherText.length);
  transcript.set(ephPublic, 0);
  transcript.set(cipherText, ephPublic.length);

  return {
    ciphertext: {
      v: 1,
      kem: kemId,
      classical: "X25519",
      ecdhPublicKeyB64: toBase64(ephPublic),
      mlkemCipherTextB64: toBase64(cipherText),
    },
    sharedSecret: combineSecrets(ecdhShared, mlkemShared, transcript),
  };
}

export function hybridKemDecapsulate(options: {
  ciphertext: HybridKemCiphertext;
  recipientEcdhSecretKey: Uint8Array;
  recipientMlkemSecretKey: Uint8Array;
}): Uint8Array {
  const ephPublic = fromBase64(options.ciphertext.ecdhPublicKeyB64);
  const mlkemCt = fromBase64(options.ciphertext.mlkemCipherTextB64);
  const ecdhShared = x25519.getSharedSecret(
    options.recipientEcdhSecretKey,
    ephPublic,
  );
  const mlkemShared = getProvider()
    .kem(options.ciphertext.kem)
    .decapsulate(mlkemCt, options.recipientMlkemSecretKey);

  const transcript = new Uint8Array(ephPublic.length + mlkemCt.length);
  transcript.set(ephPublic, 0);
  transcript.set(mlkemCt, ephPublic.length);
  return combineSecrets(ecdhShared, mlkemShared, transcript);
}
