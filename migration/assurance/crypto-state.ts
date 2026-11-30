/**
 * Cryptographic state assertions for rollback correctness.
 * Status strings alone are insufficient — verify actual decryptability.
 */
import { createHash } from "node:crypto";
import {
  aesGcmDecrypt,
  decryptHybrid,
  fromBase64,
  rsaOaepUnwrap,
  utf8Decode,
  utf8Encode,
} from "../../core/crypto";
import { restoreFromCheckpoint } from "../rollback";
import { sha256Canonical } from "./evidence";
import {
  readCheckpoint,
  readEvidence,
  readPrivateKeyring,
} from "./store";

export interface RollbackCryptoAssertion {
  ok: boolean;
  detail: string;
  phase: string;
  recoveredFrom: "legacy-rsa" | null;
  plaintextMatchesCheckpoint: boolean;
  legacyDecryptOk: boolean;
  /** After rollback, evidence must not claim an active hybrid as the recovery path. */
  evidenceStatusRolledBack: boolean;
  evidenceHybridDigestCleared: boolean;
  legacyBlobDigestMatchesCheckpoint: boolean;
  plaintextSha256Matches: boolean;
  checks: Array<{ id: string; ok: boolean; detail: string }>;
}

/**
 * Independently re-open durable store and prove rollback crypto state.
 */
export function assertRolledBackCryptoState(
  storePath: string,
  expectedPlaintext?: string,
): RollbackCryptoAssertion {
  const checks: RollbackCryptoAssertion["checks"] = [];
  const push = (id: string, ok: boolean, detail: string) => {
    checks.push({ id, ok, detail });
    return ok;
  };

  const evidence = readEvidence(storePath);
  const checkpoint = readCheckpoint(storePath);
  const keyring = readPrivateKeyring(storePath);

  if (!checkpoint) {
    return {
      ok: false,
      detail: "no checkpoint",
      phase: "unknown",
      recoveredFrom: null,
      plaintextMatchesCheckpoint: false,
      legacyDecryptOk: false,
      evidenceStatusRolledBack: false,
      evidenceHybridDigestCleared: false,
      legacyBlobDigestMatchesCheckpoint: false,
      plaintextSha256Matches: false,
      checks: [{ id: "checkpoint", ok: false, detail: "missing" }],
    };
  }

  const statusOk = push(
    "evidence-status",
    evidence.status === "rolled-back" && evidence.stage === "rolled-back",
    `status=${evidence.status} stage=${evidence.stage}`,
  );

  const restored = restoreFromCheckpoint({ checkpoint, keyring });
  const matchOk = push(
    "checkpoint-hash",
    restored.matchesCheckpoint,
    restored.matchesCheckpoint
      ? "plaintext hash matches checkpoint"
      : "plaintext hash mismatch",
  );
  const phaseOk = push(
    "phase",
    restored.phase === "rsa-legacy" && restored.recoveredFrom === "legacy-rsa",
    `phase=${restored.phase} recoveredFrom=${restored.recoveredFrom}`,
  );

  // Independent legacy unwrap (do not trust restoreFromCheckpoint alone)
  let legacyDecryptOk = false;
  try {
    const dek = rsaOaepUnwrap(
      keyring.rsa.privateKeyPem,
      fromBase64(checkpoint.legacyBlob.ciphertext),
    );
    if (!checkpoint.legacyBlob.nested) throw new Error("missing nested");
    const pt = utf8Decode(
      aesGcmDecrypt(
        dek,
        fromBase64(checkpoint.legacyBlob.nested.nonce),
        fromBase64(checkpoint.legacyBlob.nested.ciphertext),
        checkpoint.legacyBlob.nested.aad
          ? utf8Encode(checkpoint.legacyBlob.nested.aad)
          : undefined,
      ),
    );
    legacyDecryptOk = pt === restored.plaintext;
    if (expectedPlaintext !== undefined) {
      legacyDecryptOk = legacyDecryptOk && pt === expectedPlaintext;
    }
  } catch (err) {
    legacyDecryptOk = false;
    push(
      "legacy-decrypt",
      false,
      err instanceof Error ? err.message : String(err),
    );
  }
  if (legacyDecryptOk) {
    push("legacy-decrypt", true, "RSA-OAEP + AES-GCM unwrap succeeded");
  }

  const expectedPlaintextOk =
    expectedPlaintext === undefined || restored.plaintext === expectedPlaintext;
  push(
    "expected-plaintext",
    expectedPlaintextOk,
    expectedPlaintextOk
      ? "plaintext matches expected"
      : "plaintext does not match expected",
  );

  // Rolled-back evidence must clear hybrid claim (recovery path is legacy)
  const hybridCleared = evidence.state.hybridEnvelopeSha256 === null;
  push(
    "hybrid-cleared-in-evidence",
    hybridCleared,
    hybridCleared
      ? "evidence hybridEnvelopeSha256 is null after rollback"
      : `evidence still claims hybrid digest ${evidence.state.hybridEnvelopeSha256?.slice(0, 12)}`,
  );

  const legacyDigest = sha256Canonical(checkpoint.legacyBlob);
  const legacyDigestOk = evidence.state.legacyBlobSha256 === legacyDigest;
  push(
    "legacy-digest",
    legacyDigestOk,
    legacyDigestOk
      ? "evidence legacyBlobSha256 matches checkpoint blob"
      : "legacy digest mismatch vs checkpoint",
  );

  const ptHash = createHash("sha256")
    .update(restored.plaintext)
    .digest("hex");
  const ptHashOk = evidence.state.plaintextSha256 === ptHash;
  push(
    "plaintext-digest",
    ptHashOk,
    ptHashOk
      ? "evidence plaintextSha256 matches recovered plaintext"
      : "plaintext digest mismatch",
  );

  // If checkpoint retained a hybrid envelope, it may still decrypt, but
  // rollback correctness is defined by legacy recovery + phase, not hybrid wipe.
  if (checkpoint.hybridEnvelope) {
    try {
      decryptHybrid({
        envelope: checkpoint.hybridEnvelope,
        keyring,
        prefer: "auto",
      });
      push(
        "hybrid-still-decryptable-optional",
        true,
        "hybrid envelope still decrypts (non-destructive rollback retains ciphertext)",
      );
    } catch {
      push(
        "hybrid-still-decryptable-optional",
        true,
        "hybrid envelope not required for rollback success",
      );
    }
  }

  const ok =
    statusOk &&
    matchOk &&
    phaseOk &&
    legacyDecryptOk &&
    expectedPlaintextOk &&
    hybridCleared &&
    legacyDigestOk &&
    ptHashOk;

  return {
    ok,
    detail: ok
      ? "rollback cryptographic state verified via legacy decrypt"
      : `rollback crypto assertion failed: ${checks
          .filter((c) => !c.ok)
          .map((c) => c.id)
          .join(",")}`,
    phase: restored.phase,
    recoveredFrom: restored.recoveredFrom,
    plaintextMatchesCheckpoint: restored.matchesCheckpoint,
    legacyDecryptOk,
    evidenceStatusRolledBack: statusOk,
    evidenceHybridDigestCleared: hybridCleared,
    legacyBlobDigestMatchesCheckpoint: legacyDigestOk,
    plaintextSha256Matches: ptHashOk,
    checks,
  };
}
