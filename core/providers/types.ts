export type KemId = "ML-KEM-512" | "ML-KEM-768" | "ML-KEM-1024";
export type DilithiumId = "ML-DSA-44" | "ML-DSA-65" | "ML-DSA-87";

export interface KemProvider {
  readonly id: string;
  readonly kem: KemId;
  keygen(): { publicKey: Uint8Array; secretKey: Uint8Array };
  encapsulate(publicKey: Uint8Array): {
    cipherText: Uint8Array;
    sharedSecret: Uint8Array;
  };
  decapsulate(cipherText: Uint8Array, secretKey: Uint8Array): Uint8Array;
}

export interface SignatureProvider {
  readonly id: string;
  readonly algorithm: DilithiumId;
  keygen(): { publicKey: Uint8Array; secretKey: Uint8Array };
  sign(message: Uint8Array, secretKey: Uint8Array): Uint8Array;
  verify(
    signature: Uint8Array,
    message: Uint8Array,
    publicKey: Uint8Array,
  ): boolean;
}

export interface CryptoProviderBundle {
  readonly id: string;
  readonly label: string;
  kem(kem?: KemId): KemProvider;
  signature(algorithm?: DilithiumId): SignatureProvider;
}
