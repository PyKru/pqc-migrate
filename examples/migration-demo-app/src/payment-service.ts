/**
 * Synthetic legacy consuming application — payment API crypto surface.
 * Used by the migration readiness demo for inventory + protocol scenarios.
 * Do not treat as production code.
 */

// RSA-OAEP wrap for long-lived customer payment tokens (legacy).
export const TOKEN_WRAP_ALG = "RSA-OAEP-SHA256";
export const TOKEN_WRAP_KEY_BITS = 2048;

// ECDSA (secp256r1 / prime256v1) for request authentication signatures.
export const AUTH_SIGNATURE_ALG = "ECDSA";
export const AUTH_CURVE = "secp256r1";

// ECDH / X25519-style key agreement for session establishment (legacy path).
export const SESSION_KEX = "ECDH";
export const SESSION_CURVE = "X25519";

export interface PaymentTokenEnvelope {
  alg: typeof TOKEN_WRAP_ALG;
  ciphertext: string;
}

export function describeLegacyCryptoSurface() {
  return {
    confidentiality: { algorithm: "RSA", bits: TOKEN_WRAP_KEY_BITS, padding: "OAEP-SHA256" },
    authenticity: { algorithm: AUTH_SIGNATURE_ALG, curve: AUTH_CURVE },
    keyAgreement: { algorithm: SESSION_KEX, curve: SESSION_CURVE },
  };
}
