/**
 * Production-grade migration assurance types.
 * Evidence never contains private keys or shared secrets.
 */

import type { HashMetadata } from "../../core/interop/external/hash";
import type { AssuranceSubjectBinding } from "./subject-binding";

export const ASSURANCE_SCHEMA_VERSION = "1.0.0" as const;
export const PACKAGE_VERSION_PIN = "0.1.0" as const;

export type { AssuranceSubjectBinding } from "./subject-binding";

export type AssuranceStage =
  | "init"
  | "policy-check"
  | "legacy-seal"
  | "migrate-hybrid"
  | "verify-forward"
  | "checkpoint"
  | "complete"
  | "rolled-back"
  | "failed";

export const ASSURANCE_STAGES: AssuranceStage[] = [
  "init",
  "policy-check",
  "legacy-seal",
  "migrate-hybrid",
  "verify-forward",
  "checkpoint",
  "complete",
];

export interface AssurancePolicySnapshot {
  policyVersion: string;
  allowExplicitDowngrade: false;
  allowSilentDowngrade: false;
  requestedAlgorithm: string;
  negotiatedAlgorithm: string;
  negotiationOk: boolean;
  fingerprint: string;
}

export interface AssuranceProviderSnapshot {
  providerId: string;
  /** Non-secret fingerprint of public key material only. */
  keyringPublicFingerprint: string;
  keyringId: string;
  kemId: string;
  signatureId: string;
}

export interface AssuranceStateDigests {
  /** SHA-256 of canonical legacy blob JSON (ciphertext only — no plaintext). */
  legacyBlobSha256: string;
  /** SHA-256 of canonical hybrid envelope JSON after migration (if present). */
  hybridEnvelopeSha256: string | null;
  /** SHA-256 of plaintext (for checkpoint integrity only — not exported as plaintext). */
  plaintextSha256: string;
}

export interface AssuranceOperationEvidence {
  kind: "migration-assurance-evidence";
  schemaVersion: typeof ASSURANCE_SCHEMA_VERSION;
  packageVersion: typeof PACKAGE_VERSION_PIN;
  operationId: string;
  runId: string;
  createdAt: string;
  updatedAt: string;
  stage: AssuranceStage;
  status: "running" | "crashed" | "completed" | "rolled-back" | "failed";
  policy: AssurancePolicySnapshot;
  provider: AssuranceProviderSnapshot;
  state: AssuranceStateDigests;
  checkpointId: string | null;
  /** Durable store path (absolute) — for independent verifier. */
  storePath: string;
  crashAfterStage: AssuranceStage | null;
  providerOutage: {
    beforeExecution: boolean;
    duringExecution: boolean;
    detail: string;
  };
  result: string;
  /**
   * Immutable exposure/assessment subject binding (E2E-EXP-03).
   * Required for new operations; resume must preserve the original binding.
   */
  subjectBinding: AssuranceSubjectBinding;
  /** Canonical content digest of this evidence object (excluding digest fields). */
  contentSha256: string;
  hashMetadata: HashMetadata;
}

export interface AssuranceRunManifest {
  kind: "migration-assurance-run";
  schemaVersion: typeof ASSURANCE_SCHEMA_VERSION;
  packageVersion: typeof PACKAGE_VERSION_PIN;
  runId: string;
  operationId: string;
  createdAt: string;
  storePath: string;
  stagesCompleted: AssuranceStage[];
  lastDurableStage: AssuranceStage;
  status: AssuranceOperationEvidence["status"];
  artifactHashes: {
    "evidence.json": string;
    "manifest.json"?: string;
    "checkpoint.json"?: string;
  };
  /** Evidence contentSha256 must match evidence.json binding. */
  evidenceContentSha256: string;
  /** Mirror of evidence subject binding for independent verify without trusting evidence alone. */
  subjectBinding: AssuranceSubjectBinding;
  secretsExported: false;
}
