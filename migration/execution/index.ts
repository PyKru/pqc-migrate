import {
  aesGcmDecrypt,
  aesGcmEncrypt,
  createHybridKeyring,
  decryptHybrid,
  encryptHybrid,
  generateDek,
  generateNonce,
  rsaOaepUnwrap,
  rsaOaepWrap,
  toBase64,
  fromBase64,
  utf8Decode,
  utf8Encode,
  type HybridEnvelope,
  type HybridKeyring,
  CryptoMigrationError,
} from "../../core/crypto";
import {
  PHASE_META,
  authorizationImpliesProductionCutover,
  requireMutateAuthorization,
  type MigrationPhase,
} from "../../core/policy-engine";

export interface LegacyRsaBlob {
  ciphertext: string;
  padding: "oaep-sha256";
  nested?: { nonce: string; ciphertext: string; aad?: string };
}

export interface MigrationJob {
  id: string;
  phase: MigrationPhase;
  dryRun: boolean;
  authorized: boolean;
  actor?: string;
  createdAt: string;
  status: "simulated" | "completed" | "rejected";
  detail: string;
  envelope?: HybridEnvelope;
}

export function sealLegacyRsaDemo(
  plaintext: Uint8Array,
  keyring: HybridKeyring,
): LegacyRsaBlob {
  const dek = generateDek();
  const nonce = generateNonce();
  const aad = "pre-migration-rsa";
  // AAD must match what migrateLegacyBlob passes into aesGcmDecrypt.
  const ciphertext = aesGcmEncrypt(dek, nonce, plaintext, utf8Encode(aad));
  return {
    ciphertext: toBase64(rsaOaepWrap(keyring.rsa.publicKeyPem, dek)),
    padding: "oaep-sha256",
    nested: {
      nonce: toBase64(nonce),
      ciphertext: toBase64(ciphertext),
      aad,
    },
  };
}

export function migrateLegacyBlob(options: {
  legacy: LegacyRsaBlob;
  keyring: HybridKeyring;
  targetPhase: MigrationPhase;
  authorize: boolean;
  /** Exact-token override; only `"YES"` authorizes (soft tokens refuse). */
  authorizeToken?: string;
  dryRun?: boolean;
  actor?: string;
}): { job: MigrationJob; plaintext?: string; envelope?: HybridEnvelope } {
  const { legacy, keyring, targetPhase, actor } = options;
  const authorize =
    options.authorizeToken !== undefined
      ? options.authorizeToken === "YES"
      : options.authorize;
  const dryRun = options.dryRun ?? !authorize;

  if (targetPhase === "rsa-legacy") {
    throw new CryptoMigrationError(
      "Choose hybrid-dual or later to leave RSA-only storage",
      "UNSUPPORTED_PHASE",
    );
  }

  if (PHASE_META[targetPhase].mayBreakRsaOnlyClients && !authorize) {
    throw new CryptoMigrationError(
      "pq-only requires explicit authorization",
      "UNAUTHORIZED",
    );
  }

  let plaintext: Uint8Array;
  try {
    const dek = rsaOaepUnwrap(
      keyring.rsa.privateKeyPem,
      fromBase64(legacy.ciphertext),
    );
    if (legacy.nested) {
      plaintext = aesGcmDecrypt(
        dek,
        fromBase64(legacy.nested.nonce),
        fromBase64(legacy.nested.ciphertext),
        legacy.nested.aad ? utf8Encode(legacy.nested.aad) : undefined,
      );
    } else {
      plaintext = dek;
    }
  } catch {
    throw new CryptoMigrationError(
      "Failed to unwrap legacy RSA ciphertext",
      "DECRYPT_FAILED",
    );
  }

  if (dryRun) {
    return {
      job: {
        id: crypto.randomUUID(),
        phase: targetPhase,
        dryRun: true,
        authorized: false,
        actor,
        createdAt: new Date().toISOString(),
        status: "simulated",
        detail: `Dry-run would re-wrap ${plaintext.length} bytes into ${targetPhase} without deleting the legacy blob`,
      },
      plaintext: utf8Decode(plaintext),
    };
  }

  const decision = requireMutateAuthorization({
    action: "migration.execute",
    authorize: options.authorize,
    authorizeToken: options.authorizeToken,
    actor,
    reason: "explicit re-encryption approval — not fleet cutover",
  });
  if (authorizationImpliesProductionCutover(decision) !== false) {
    throw new Error("migration.execute must never imply production cutover");
  }

  const envelope = encryptHybrid({
    plaintext,
    keyring,
    phase: targetPhase,
    aad: legacy.nested?.aad ?? "migrated-from-rsa",
  });

  // Non-destructive: caller retains legacy blob; we only emit the new envelope.
  return {
    job: {
      id: crypto.randomUUID(),
      phase: targetPhase,
      dryRun: false,
      authorized: true,
      actor,
      createdAt: new Date().toISOString(),
      status: "completed",
      detail: `Re-wrapped into ${targetPhase}; original RSA blob not deleted`,
      envelope,
    },
    plaintext: utf8Decode(plaintext),
    envelope,
  };
}

export function simulateNewWrite(
  message: string,
  phase: MigrationPhase,
  keyring?: HybridKeyring,
) {
  const kr = keyring ?? createHybridKeyring();
  const envelope = encryptHybrid({
    plaintext: utf8Encode(message),
    keyring: kr,
    phase,
    aad: "migration-simulate",
  });
  const recovered = utf8Decode(
    decryptHybrid({ envelope, keyring: kr, prefer: "auto" }),
  );
  return { keyring: kr, envelope, recovered, ok: recovered === message };
}
