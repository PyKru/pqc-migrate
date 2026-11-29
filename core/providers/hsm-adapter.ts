import { createHash, randomBytes } from "node:crypto";
import type {
  CryptoProviderBundle,
  DilithiumId,
  KemId,
  KemProvider,
  SignatureProvider,
} from "./types";
import { getProvider } from "./noble-provider";

/**
 * Simulated HSM-backed provider adapter.
 * Private keys never leave the adapter boundary in API responses;
 * only key handles are exposed. This is not a real PKCS#11/HSM integration.
 */
interface HsmSlot {
  handle: string;
  label: string;
  kemId: KemId;
  signatureId: DilithiumId;
  kemSecretKey: Uint8Array;
  kemPublicKey: Uint8Array;
  signSecretKey: Uint8Array;
  signPublicKey: Uint8Array;
}

const slots = new Map<string, HsmSlot>();

export function hsmListHandles(): Array<{ handle: string; label: string }> {
  return [...slots.values()].map((s) => ({ handle: s.handle, label: s.label }));
}

export function hsmProvisionKey(label: string, kemId: KemId = "ML-KEM-768"): string {
  const base = getProvider();
  const kem = base.kem(kemId).keygen();
  const sign = base.signature("ML-DSA-65").keygen();
  const handle = `hsm:${createHash("sha256").update(randomBytes(16)).digest("hex").slice(0, 12)}`;
  slots.set(handle, {
    handle,
    label,
    kemId,
    signatureId: "ML-DSA-65",
    kemSecretKey: kem.secretKey,
    kemPublicKey: kem.publicKey,
    signSecretKey: sign.secretKey,
    signPublicKey: sign.publicKey,
  });
  return handle;
}

function requireSlot(handle: string): HsmSlot {
  const slot = slots.get(handle);
  if (!slot) throw new Error(`Unknown HSM key handle: ${handle}`);
  return slot;
}

export function createHsmProviderBundle(handle: string): CryptoProviderBundle {
  const slot = requireSlot(handle);
  const base = getProvider();

  const kem: KemProvider = {
    id: `hsm/${slot.kemId}/${handle}`,
    kem: slot.kemId,
    keygen() {
      throw new Error("HSM keys are provisioned via hsmProvisionKey; keygen is disabled");
    },
    encapsulate(publicKey: Uint8Array) {
      return base.kem(slot.kemId).encapsulate(publicKey);
    },
    decapsulate(cipherText: Uint8Array, _secretKey: Uint8Array) {
      // Ignore caller-supplied secret; use HSM-resident key only.
      return base.kem(slot.kemId).decapsulate(cipherText, slot.kemSecretKey);
    },
  };

  const signature: SignatureProvider = {
    id: `hsm/${slot.signatureId}/${handle}`,
    algorithm: slot.signatureId,
    keygen() {
      throw new Error("HSM keys are provisioned via hsmProvisionKey; keygen is disabled");
    },
    sign(message: Uint8Array, _secretKey: Uint8Array) {
      return base.signature(slot.signatureId).sign(message, slot.signSecretKey);
    },
    verify(signatureBytes, message, publicKey) {
      return base
        .signature(slot.signatureId)
        .verify(
          signatureBytes,
          message,
          publicKey.length ? publicKey : slot.signPublicKey,
        );
    },
  };

  return {
    id: `hsm-simulated:${handle}`,
    label: `Simulated HSM slot (${slot.label})`,
    kem: () => kem,
    signature: () => signature,
  };
}

export function hsmPublicMaterial(handle: string) {
  const slot = requireSlot(handle);
  return {
    handle: slot.handle,
    label: slot.label,
    kemId: slot.kemId,
    signatureId: slot.signatureId,
    kemPublicKey: slot.kemPublicKey,
    signPublicKey: slot.signPublicKey,
  };
}
