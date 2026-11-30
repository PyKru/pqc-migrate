/**
 * Independent cryptographic counterparts used only for external interop validation.
 * Dynamic imports — absence yields honest skipped/unsupported outcomes.
 */
import { ml_kem512, ml_kem768, ml_kem1024 } from "@noble/post-quantum/ml-kem.js";
import { ml_dsa44, ml_dsa65, ml_dsa87 } from "@noble/post-quantum/ml-dsa.js";
import { randomBytes } from "node:crypto";
import type { DilithiumId, KemId } from "../../providers/types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyKem = any;

const NOBLE_KEM: Record<KemId, AnyKem> = {
  "ML-KEM-512": ml_kem512,
  "ML-KEM-768": ml_kem768,
  "ML-KEM-1024": ml_kem1024,
};

const NOBLE_SIG: Record<DilithiumId, AnyKem> = {
  "ML-DSA-44": ml_dsa44,
  "ML-DSA-65": ml_dsa65,
  "ML-DSA-87": ml_dsa87,
};

const MLKEM_CLASS: Record<KemId, string> = {
  "ML-KEM-512": "MlKem512",
  "ML-KEM-768": "MlKem768",
  "ML-KEM-1024": "MlKem1024",
};

export function nobleKemKeygen(kem: KemId): {
  publicKey: Uint8Array;
  secretKey: Uint8Array;
} {
  const impl = NOBLE_KEM[kem];
  return impl.keygen(randomBytes(impl.lengths.seed!));
}

export function nobleKemEncap(
  kem: KemId,
  publicKey: Uint8Array,
): { cipherText: Uint8Array; sharedSecret: Uint8Array } {
  const impl = NOBLE_KEM[kem];
  return impl.encapsulate(publicKey, randomBytes(impl.lengths.msgRand!));
}

export function nobleKemDecap(
  kem: KemId,
  cipherText: Uint8Array,
  secretKey: Uint8Array,
): Uint8Array {
  return NOBLE_KEM[kem].decapsulate(cipherText, secretKey);
}

export function nobleSigKeygen(alg: DilithiumId): {
  publicKey: Uint8Array;
  secretKey: Uint8Array;
} {
  const impl = NOBLE_SIG[alg];
  return impl.keygen(randomBytes(impl.lengths.seed!));
}

export function nobleSign(
  alg: DilithiumId,
  message: Uint8Array,
  secretKey: Uint8Array,
): Uint8Array {
  return NOBLE_SIG[alg].sign(message, secretKey);
}

export function nobleVerify(
  alg: DilithiumId,
  signature: Uint8Array,
  message: Uint8Array,
  publicKey: Uint8Array,
): boolean {
  return NOBLE_SIG[alg].verify(signature, message, publicKey);
}

export function noblePublicKeyLength(alg: DilithiumId): number {
  return NOBLE_SIG[alg].lengths.publicKey as number;
}

export async function loadMlkem(): Promise<{
  ok: true;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mod: any;
} | { ok: false; detail: string }> {
  try {
    const mod = await import("mlkem");
    return { ok: true, mod };
  } catch (e) {
    return {
      ok: false,
      detail: e instanceof Error ? e.message : String(e),
    };
  }
}

export async function mlkemKeygen(kem: KemId): Promise<{
  publicKey: Uint8Array;
  secretKey: Uint8Array;
}> {
  const loaded = await loadMlkem();
  if (!loaded.ok) throw new Error(`mlkem unavailable: ${loaded.detail}`);
  const Cls = loaded.mod[MLKEM_CLASS[kem]];
  const k = new Cls();
  const [pk, sk] = await k.generateKeyPair();
  return { publicKey: new Uint8Array(pk), secretKey: new Uint8Array(sk) };
}

export async function mlkemEncap(
  kem: KemId,
  publicKey: Uint8Array,
): Promise<{ cipherText: Uint8Array; sharedSecret: Uint8Array }> {
  const loaded = await loadMlkem();
  if (!loaded.ok) throw new Error(`mlkem unavailable: ${loaded.detail}`);
  const Cls = loaded.mod[MLKEM_CLASS[kem]];
  const k = new Cls();
  const [ct, ss] = await k.encap(publicKey);
  return {
    cipherText: new Uint8Array(ct),
    sharedSecret: new Uint8Array(ss),
  };
}

export async function mlkemDecap(
  kem: KemId,
  cipherText: Uint8Array,
  secretKey: Uint8Array,
): Promise<Uint8Array> {
  const loaded = await loadMlkem();
  if (!loaded.ok) throw new Error(`mlkem unavailable: ${loaded.detail}`);
  const Cls = loaded.mod[MLKEM_CLASS[kem]];
  const k = new Cls();
  const ss = await k.decap(cipherText, secretKey);
  return new Uint8Array(ss);
}

export async function loadMldsaWasm(): Promise<{
  ok: true;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  mod: any;
} | { ok: false; detail: string }> {
  try {
    const mod = await import("mldsa-wasm");
    return { ok: true, mod: mod.default ?? mod };
  } catch (e) {
    return {
      ok: false,
      detail: e instanceof Error ? e.message : String(e),
    };
  }
}

export async function mldsaWasmSignVerifyRound(
  alg: DilithiumId,
  message: Uint8Array,
): Promise<{
  publicKeyRaw: Uint8Array;
  signature: Uint8Array;
}> {
  const loaded = await loadMldsaWasm();
  if (!loaded.ok) throw new Error(`mldsa-wasm unavailable: ${loaded.detail}`);
  const api = loaded.mod;
  const key = await api.generateKey({ name: alg }, true, ["sign", "verify"]);
  const spki = Buffer.from(await api.exportKey("spki", key.publicKey));
  const pubLen = noblePublicKeyLength(alg);
  const publicKeyRaw = new Uint8Array(spki.subarray(spki.length - pubLen));
  const signature = new Uint8Array(
    await api.sign({ name: alg }, key.privateKey, message),
  );
  return { publicKeyRaw, signature };
}

export async function mldsaWasmVerifyNoble(
  alg: DilithiumId,
  publicKeyRaw: Uint8Array,
  signature: Uint8Array,
  message: Uint8Array,
): Promise<boolean> {
  const loaded = await loadMldsaWasm();
  if (!loaded.ok) throw new Error(`mldsa-wasm unavailable: ${loaded.detail}`);
  const api = loaded.mod;
  const jwk = {
    kty: "AKP",
    alg,
    pub: Buffer.from(publicKeyRaw).toString("base64url"),
    key_ops: ["verify"],
    ext: true,
  };
  const pk = await api.importKey("jwk", jwk, { name: alg }, true, ["verify"]);
  return Boolean(await api.verify({ name: alg }, pk, signature, message));
}
