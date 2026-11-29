import { randomUUID } from "node:crypto";
import { getProvider, type DilithiumId, type KemId } from "../providers";
import { toBase64 } from "./encoding";
import { generateRsaKeyPair } from "./rsa";
import type { HybridKeyring } from "./types";

export function createHybridKeyring(options?: {
  rsaBits?: number;
  kemId?: KemId;
  signatureId?: DilithiumId;
  providerId?: string;
}): HybridKeyring {
  const providerId = options?.providerId ?? "noble-post-quantum";
  const kemId = options?.kemId ?? "ML-KEM-768";
  const signatureId = options?.signatureId ?? "ML-DSA-65";
  const provider = getProvider(providerId);
  const kem = provider.kem(kemId).keygen();
  const sign = provider.signature(signatureId).keygen();

  return {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    providerId,
    kemId,
    signatureId,
    rsa: generateRsaKeyPair(options?.rsaBits ?? 2048),
    kem: {
      publicKeyB64: toBase64(kem.publicKey),
      secretKeyB64: toBase64(kem.secretKey),
    },
    sign: {
      publicKeyB64: toBase64(sign.publicKey),
      secretKeyB64: toBase64(sign.secretKey),
    },
  };
}

/** Public view safe for dashboards and API responses. */
export function publicKeyringView(keyring: HybridKeyring) {
  return {
    id: keyring.id,
    createdAt: keyring.createdAt,
    providerId: keyring.providerId,
    kemId: keyring.kemId,
    signatureId: keyring.signatureId,
    rsaBits: keyring.rsa.bits,
    rsaPublicKeyPem: keyring.rsa.publicKeyPem,
    kemPublicKeyB64: keyring.kem.publicKeyB64,
    signPublicKeyB64: keyring.sign.publicKeyB64,
  };
}
