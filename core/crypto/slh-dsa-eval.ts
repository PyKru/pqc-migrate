import { randomBytes } from "node:crypto";
import { slh_dsa_sha2_128s } from "@noble/post-quantum/slh-dsa.js";

/**
 * SLH-DSA (FIPS 205) evaluation path.
 * Status: evaluation — suitable for firmware/code-signing experiments;
 * not the default application signature algorithm in this build.
 */
export const SLH_DSA_EVAL_ID = "SLH-DSA-SHA2-128s" as const;

export interface SlhDsaEvaluationReport {
  algorithm: typeof SLH_DSA_EVAL_ID;
  standard: "FIPS 205";
  status: "evaluation";
  publicKeyBytes: number;
  secretKeyBytes: number;
  signatureBytes: number;
  roundTripOk: boolean;
  notes: string[];
}

export function evaluateSlhDsa(message = "pqmf-slh-dsa-eval"): SlhDsaEvaluationReport {
  const seed = randomBytes(slh_dsa_sha2_128s.lengths.seed!);
  const { publicKey, secretKey } = slh_dsa_sha2_128s.keygen(seed);
  const msg = new TextEncoder().encode(message);
  const signature = slh_dsa_sha2_128s.sign(msg, secretKey);
  const roundTripOk = slh_dsa_sha2_128s.verify(signature, msg, publicKey);

  return {
    algorithm: SLH_DSA_EVAL_ID,
    standard: "FIPS 205",
    status: "evaluation",
    publicKeyBytes: publicKey.length,
    secretKeyBytes: secretKey.length,
    signatureBytes: signature.length,
    roundTripOk,
    notes: [
      "SLH-DSA is hash-based and standardized in FIPS 205.",
      "Signatures are large relative to ML-DSA — evaluate for code-signing / firmware niches first.",
      "Default application signatures in this framework remain ML-DSA-65 unless policy selects otherwise.",
    ],
  };
}

export function slhDsaSign(message: Uint8Array, secretKey: Uint8Array): Uint8Array {
  return slh_dsa_sha2_128s.sign(message, secretKey);
}

export function slhDsaVerify(
  signature: Uint8Array,
  message: Uint8Array,
  publicKey: Uint8Array,
): boolean {
  return slh_dsa_sha2_128s.verify(signature, message, publicKey);
}

export function slhDsaKeygen() {
  const seed = randomBytes(slh_dsa_sha2_128s.lengths.seed!);
  return slh_dsa_sha2_128s.keygen(seed);
}
