/**
 * Evidence Storage Broker barrel.
 *
 * SoT after CRI-TRANSFORM-01-B71 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/evidence-broker/` (compat barrel retained at old path).
 * Preserves evidence isolation; does not rewrite verdicts or reopen holds.
 */
export { signBrokerRequest, verifyBrokerRequest } from "./auth";
export { EvidenceBrokerClient } from "./client";
export { startEvidenceBroker } from "./server";
export { EvidenceObjectStore, sha256Hex } from "./store";
export type {
  BrokerConfig,
  BrokerOp,
  BrokerRequest,
  BrokerResponse,
  EvidenceManifest,
  VerifiedSnapshot,
} from "./types";
