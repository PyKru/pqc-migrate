import type { MigrationPhase } from "../policy-engine";
import type { DilithiumId, KemId } from "../providers/types";
import type { RsaKeyPairPem } from "./rsa";

export type { MigrationPhase };

export interface HybridKeyring {
  id: string;
  createdAt: string;
  providerId: string;
  kemId: KemId;
  signatureId: DilithiumId;
  rsa: RsaKeyPairPem;
  kem: { publicKeyB64: string; secretKeyB64: string };
  sign: { publicKeyB64: string; secretKeyB64: string };
}

export interface HybridEnvelope {
  v: 1;
  mode: MigrationPhase;
  suite: {
    kem: KemId;
    rsaWrap: "RSA-OAEP-SHA256";
    aead: "AES-256-GCM";
  };
  ciphertext: string;
  nonce: string;
  rsaWrappedDek?: string;
  pqCiphertext?: string;
  pqWrappedDek?: string;
  aad?: string;
  keyringId: string;
  createdAt: string;
}

export interface HybridSignature {
  v: 1;
  mode: MigrationPhase;
  suite: {
    pqSign: DilithiumId;
    rsaSign: "RSA-PSS-SHA256";
  };
  digest: string;
  rsaSignature?: string;
  pqSignature?: string;
  keyringId: string;
  createdAt: string;
}

export class CryptoMigrationError extends Error {
  constructor(
    message: string,
    readonly code:
      | "UNSUPPORTED_PHASE"
      | "MISSING_RSA_PATH"
      | "MISSING_PQ_PATH"
      | "DECRYPT_FAILED"
      | "VERIFY_FAILED"
      | "INVALID_ENVELOPE"
      | "UNAUTHORIZED",
  ) {
    super(message);
    this.name = "CryptoMigrationError";
  }
}
