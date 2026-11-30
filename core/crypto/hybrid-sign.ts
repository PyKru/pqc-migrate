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

  // Always run both verifiers (fail closed). Absent signature material becomes
  // an empty payload so an attacker cannot skip a check by omitting fields.
  const rsaValid = rsaPssVerify(
    keyring.rsa.publicKeyPem,
    message,
    signature.rsaSignature
      ? fromBase64(signature.rsaSignature)
      : new Uint8Array(0),
  );

  const signer = getProvider(keyring.providerId).signature(keyring.signatureId);
  const pqValid = signer.verify(
    signature.pqSignature
      ? fromBase64(signature.pqSignature)
      : new Uint8Array(0),
    message,
    fromBase64(keyring.sign.publicKeyB64),
  );

  const valid =
    require === "rsa"
      ? rsaValid
      : require === "pq"
        ? pqValid
        : require === "both"
          ? rsaValid && pqValid
          : rsaValid || pqValid;

  return { valid, rsaValid, pqValid };
}
