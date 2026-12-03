/**
 * CRI-PQM rollback guidance + lab checkpoint restore — SoT after
 * CRI-TRANSFORM-01-B49 leaf extract (TX-P5-PQM seventh reversible leaf).
 *
 * Extracted from `migration/rollback/index.ts` (compatibility re-export
 * retained at old path). `rollbackGuidance` is documentation strings only —
 * not an automatic restore trigger. Checkpoint restore retains legacy RSA
 * material and never auto-deletes certificates; restore ≠ production cutover.
 * Holds unchanged.
 */

import { createHash, randomUUID } from "node:crypto";
import {
  aesGcmDecrypt,
  decryptHybrid,
  fromBase64,
  rsaOaepUnwrap,
  utf8Decode,
  utf8Encode,
  type HybridEnvelope,
  type HybridKeyring,
} from "../../core/crypto";
import type { MigrationPhase } from "../../core/policy-engine";
import type { LegacyRsaBlob } from "../../migration/execution";

/**
 * Rollback keeps original RSA material available.
 * Checkpoints capture pre-cutover state so restore is testable —
 * destructive deletion of legacy material is never automatic.
 */

export interface MigrationCheckpoint {
  id: string;
  createdAt: string;
  phaseBefore: MigrationPhase;
  phaseAfter: MigrationPhase;
  legacyBlob: LegacyRsaBlob;
  hybridEnvelope?: HybridEnvelope;
  plaintextHash: string;
  notes: string[];
}

export function rollbackGuidance(jobId: string) {
  return {
    jobId,
    destructive: false,
    steps: [
      "Continue serving the retained legacy RSA blob / certificate.",
      "Stop issuing new PQ-only envelopes for affected systems.",
      "Revert phase to hybrid-dual or rsa-legacy via explicit authorization.",
      "Invalidate only the newly emitted hybrid envelopes if they were never consumed.",
      "Restore from MigrationCheckpoint when a failed cutover left dual state inconsistent.",
    ],
  };
}

export function createMigrationCheckpoint(options: {
  phaseBefore: MigrationPhase;
  phaseAfter: MigrationPhase;
  legacyBlob: LegacyRsaBlob;
  hybridEnvelope?: HybridEnvelope;
  plaintext: string;
}): MigrationCheckpoint {
  return {
    id: randomUUID(),
    createdAt: new Date().toISOString(),
    phaseBefore: options.phaseBefore,
    phaseAfter: options.phaseAfter,
    legacyBlob: options.legacyBlob,
    hybridEnvelope: options.hybridEnvelope,
    plaintextHash: createHash("sha256").update(options.plaintext).digest("hex"),
    notes: [
      "Legacy RSA blob retained for rollback.",
      "Hybrid envelope is optional evidence of forward migration — not required to restore.",
      "Checkpoint does not delete or invalidate certificates.",
    ],
  };
}

export interface RollbackRestoreResult {
  phase: MigrationPhase;
  recoveredFrom: "legacy-rsa";
  plaintext: string;
  matchesCheckpoint: boolean;
  guidance: ReturnType<typeof rollbackGuidance>;
}

/**
 * Restore plaintext from the retained legacy RSA blob using the checkpoint.
 * Verifies integrity against the recorded plaintext hash.
 */
export function restoreFromCheckpoint(options: {
  checkpoint: MigrationCheckpoint;
  keyring: HybridKeyring;
}): RollbackRestoreResult {
  const legacy = options.checkpoint.legacyBlob;
  const dek = rsaOaepUnwrap(
    options.keyring.rsa.privateKeyPem,
    fromBase64(legacy.ciphertext),
  );
  if (!legacy.nested) {
    throw new Error("Checkpoint legacy blob missing nested ciphertext");
  }
  const plaintextBytes = aesGcmDecrypt(
    dek,
    fromBase64(legacy.nested.nonce),
    fromBase64(legacy.nested.ciphertext),
    legacy.nested.aad ? utf8Encode(legacy.nested.aad) : undefined,
  );
  const plaintext = utf8Decode(plaintextBytes);
  const hash = createHash("sha256").update(plaintext).digest("hex");

  // If a hybrid envelope exists, prove it still decrypts (forward path intact)
  // but rollback deliberately returns the legacy-sourced plaintext.
  if (options.checkpoint.hybridEnvelope) {
    decryptHybrid({
      envelope: options.checkpoint.hybridEnvelope,
      keyring: options.keyring,
      prefer: "auto",
    });
  }

  return {
    phase: options.checkpoint.phaseBefore,
    recoveredFrom: "legacy-rsa",
    plaintext,
    matchesCheckpoint: hash === options.checkpoint.plaintextHash,
    guidance: rollbackGuidance(options.checkpoint.id),
  };
}
