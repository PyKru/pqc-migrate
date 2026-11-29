import { PHASE_META, type MigrationPhase } from "../policy-engine";
import { getProvider } from "../providers";
import { fromBase64, toBase64 } from "./encoding";
import { rsaPssSign, rsaPssVerify, sha256Hex } from "./rsa";
import type { HybridKeyring, HybridSignature } from "./types";

export function signHybrid(options: {
  message: Uint8Array;
  keyring: HybridKeyring;
  phase: MigrationPhase;
}): HybridSignature {
  const { message, keyring, phase } = options;
  const meta = PHASE_META[phase];
  const signature: HybridSignature = {
    v: 1,
    mode: phase,
    suite: {
      pqSign: keyring.signatureId,
      rsaSign: "RSA-PSS-SHA256",
    },
    digest: sha256Hex(message),
    keyringId: keyring.id,
    createdAt: new Date().toISOString(),
  };

  if (meta.emitsRsaWrap) {
    signature.rsaSignature = toBase64(rsaPssSign(keyring.rsa.privateKeyPem, message));
  }

  if (meta.emitsPqWrap) {
    const signer = getProvider(keyring.providerId).signature(keyring.signatureId);
    signature.pqSignature = toBase64(
      signer.sign(message, fromBase64(keyring.sign.secretKeyB64)),
    );
  }

  return signature;
}

export function verifyHybrid(options: {
  message: Uint8Array;
  signature: HybridSignature;
  keyring: HybridKeyring;
  require?: "any" | "rsa" | "pq" | "both";
}): { valid: boolean; rsaValid: boolean | null; pqValid: boolean | null } {
  const { message, signature, keyring } = options;
  const require = options.require ?? "any";

  if (sha256Hex(message) !== signature.digest) {
    return { valid: false, rsaValid: null, pqValid: null };
  }

  let rsaValid: boolean | null = null;
  let pqValid: boolean | null = null;

  if (signature.rsaSignature) {
    rsaValid = rsaPssVerify(
      keyring.rsa.publicKeyPem,
      message,
      fromBase64(signature.rsaSignature),
    );
  }

  if (signature.pqSignature) {
    const signer = getProvider(keyring.providerId).signature(keyring.signatureId);
    pqValid = signer.verify(
      fromBase64(signature.pqSignature),
      message,
      fromBase64(keyring.sign.publicKeyB64),
    );
  }

  const valid =
    require === "rsa"
      ? rsaValid === true
      : require === "pq"
        ? pqValid === true
        : require === "both"
          ? rsaValid === true && pqValid === true
          : rsaValid === true || pqValid === true;

  return { valid, rsaValid, pqValid };
}
