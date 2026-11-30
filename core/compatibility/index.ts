import {
  inspectEnvelopePaths,
  type HybridEnvelope,
  type HybridSignature,
} from "../crypto";
import { PHASE_META, type MigrationPhase } from "../policy-engine";

export {
  buildCompatibilityMatrix,
  INTEGRATION_ADAPTERS,
} from "./matrix";
export type {
  CompatibilityCell,
  ClientProfile,
  IntegrationAdapter,
} from "./matrix";

export interface CompatibilityReport {
  phase: MigrationPhase;
  canDecryptWithRsa: boolean;
  canDecryptWithPq: boolean;
  canVerifyWithRsa: boolean;
  canVerifyWithPq: boolean;
  breaksExistingClients: boolean;
  notes: string[];
}

/**
 * Legacy RSA protection layer: describes what continues to work without
 * forcing certificate replacement or destructive cutover.
 */
export function buildCompatibilityReport(
  phase: MigrationPhase,
  sample?: HybridEnvelope,
  sampleSig?: HybridSignature,
): CompatibilityReport {
  const meta = PHASE_META[phase];
  const notes: string[] = [meta.summary];

  let canDecryptWithRsa = meta.emitsRsaWrap;
  let canDecryptWithPq = meta.emitsPqWrap;
  let canVerifyWithRsa = meta.emitsRsaWrap;
  let canVerifyWithPq = meta.emitsPqWrap;

  if (sample) {
    const paths = inspectEnvelopePaths(sample);
    canDecryptWithRsa = paths.hasRsaPath;
    canDecryptWithPq = paths.hasPqPath;
  }

  if (sampleSig) {
    canVerifyWithRsa = Boolean(sampleSig.rsaSignature);
    canVerifyWithPq = Boolean(sampleSig.pqSignature);
  }

  if (phase === "rsa-legacy") {
    notes.push(
      "Existing RSA certificates, keys, and APIs remain untouched.",
    );
    notes.push(
      "RSA-2048 remains vulnerable to sufficiently capable quantum computers; plan hybrid dual for long-lived confidentiality.",
    );
  }
  if (phase === "hybrid-dual" || phase === "pq-primary") {
    notes.push(
      "Envelope carries distinct RSA key-transport and ML-KEM establishment paths — not a naive byte concatenation of secrets.",
    );
    notes.push(
      "Signature migration is separate from encryption migration; dual-sign does not re-protect historical ciphertext.",
    );
  }
  if (phase === "pq-only") {
    notes.push(
      "RSA unwrap/sign paths omitted. Confirm inventory before enabling.",
    );
  }

  return {
    phase,
    canDecryptWithRsa,
    canDecryptWithPq,
    canVerifyWithRsa,
    canVerifyWithPq,
    breaksExistingClients: meta.mayBreakRsaOnlyClients,
    notes,
  };
}

export function classifyRsaUseCase(
  purpose: string,
):
  | "key-transport"
  | "data-encryption"
  | "digital-signature"
  | "certificate-auth"
  | "unknown" {
  const p = purpose.toLowerCase();
  if (p.includes("sign")) return "digital-signature";
  if (p.includes("cert") || p.includes("tls") || p.includes("mtls")) {
    return "certificate-auth";
  }
  if (p.includes("wrap") || p.includes("kek") || p.includes("transport")) {
    return "key-transport";
  }
  if (p.includes("encrypt") || p.includes("cipher")) return "data-encryption";
  return "unknown";
}
