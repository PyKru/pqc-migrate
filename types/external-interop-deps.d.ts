declare module "mlkem" {
  export class MlKem512 {
    generateKeyPair(): Promise<[Uint8Array, Uint8Array]>;
    encap(pk: Uint8Array): Promise<[Uint8Array, Uint8Array]>;
    decap(ct: Uint8Array, sk: Uint8Array): Promise<Uint8Array>;
  }
  export class MlKem768 {
    generateKeyPair(): Promise<[Uint8Array, Uint8Array]>;
    encap(pk: Uint8Array): Promise<[Uint8Array, Uint8Array]>;
    decap(ct: Uint8Array, sk: Uint8Array): Promise<Uint8Array>;
  }
  export class MlKem1024 {
    generateKeyPair(): Promise<[Uint8Array, Uint8Array]>;
    encap(pk: Uint8Array): Promise<[Uint8Array, Uint8Array]>;
    decap(ct: Uint8Array, sk: Uint8Array): Promise<Uint8Array>;
  }
}

declare module "mldsa-wasm" {
  const api: {
    generateKey(
      algorithm: { name: string },
      extractable: boolean,
      usages: string[],
    ): Promise<{ publicKey: CryptoKey; privateKey: CryptoKey }>;
    exportKey(format: string, key: CryptoKey): Promise<ArrayBuffer>;
    importKey(
      format: string,
      keyData: unknown,
      algorithm: { name: string },
      extractable: boolean,
      usages: string[],
    ): Promise<CryptoKey>;
    sign(
      algorithm: { name: string },
      key: CryptoKey,
      data: BufferSource,
    ): Promise<ArrayBuffer>;
    verify(
      algorithm: { name: string },
      key: CryptoKey,
      signature: BufferSource,
      data: BufferSource,
    ): Promise<boolean>;
  };
  export default api;
}
