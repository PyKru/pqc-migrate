import { randomBytes } from "node:crypto";
import { ml_kem512, ml_kem768, ml_kem1024 } from "@noble/post-quantum/ml-kem.js";
import { ml_dsa44, ml_dsa65, ml_dsa87 } from "@noble/post-quantum/ml-dsa.js";
import type {
  CryptoProviderBundle,
  DilithiumId,
  KemId,
  KemProvider,
  SignatureProvider,
} from "./types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type KemImpl = any;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SigImpl = any;

const KEMS: Record<KemId, KemImpl> = {
  "ML-KEM-512": ml_kem512,
  "ML-KEM-768": ml_kem768,
  "ML-KEM-1024": ml_kem1024,
};

const SIGS: Record<DilithiumId, SigImpl> = {
  "ML-DSA-44": ml_dsa44,
  "ML-DSA-65": ml_dsa65,
  "ML-DSA-87": ml_dsa87,
};

function makeKem(kem: KemId): KemProvider {
  const impl = KEMS[kem];
  return {
    id: `noble/${kem}`,
    kem,
    keygen() {
      const seed = randomBytes(impl.lengths.seed!);
      return impl.keygen(seed);
    },
    encapsulate(publicKey: Uint8Array) {
      const msg = randomBytes(impl.lengths.msgRand!);
      return impl.encapsulate(publicKey, msg);
    },
    decapsulate(cipherText: Uint8Array, secretKey: Uint8Array) {
      return impl.decapsulate(cipherText, secretKey);
    },
  };
}

function makeSig(algorithm: DilithiumId): SignatureProvider {
  const impl = SIGS[algorithm];
  return {
    id: `noble/${algorithm}`,
    algorithm,
    keygen() {
      const seed = randomBytes(impl.lengths.seed!);
      return impl.keygen(seed);
    },
    sign(message: Uint8Array, secretKey: Uint8Array) {
      return impl.sign(message, secretKey);
    },
    verify(
      signature: Uint8Array,
      message: Uint8Array,
      publicKey: Uint8Array,
    ) {
      return impl.verify(signature, message, publicKey);
    },
  };
}

export const nobleProvider: CryptoProviderBundle = {
  id: "noble-post-quantum",
  // "FIPS 203/204" names the NIST algorithm standards implemented — not FIPS 140-3 module validation.
  label: "@noble/post-quantum (NIST FIPS 203/204 algorithms; not FIPS 140-3 validated)",
  kem(kem: KemId = "ML-KEM-768") {
    return makeKem(kem);
  },
  signature(algorithm: DilithiumId = "ML-DSA-65") {
    return makeSig(algorithm);
  },
};

const providers = new Map<string, CryptoProviderBundle>([
  [nobleProvider.id, nobleProvider],
]);

export function registerProvider(bundle: CryptoProviderBundle) {
  providers.set(bundle.id, bundle);
}

export function getProvider(id = "noble-post-quantum"): CryptoProviderBundle {
  const found = providers.get(id);
  if (!found) {
    throw new Error(`Unknown crypto provider: ${id}`);
  }
  return found;
}

export function listProviders(): CryptoProviderBundle[] {
  return [...providers.values()];
}
