import {
  createHybridKeyring,
  rsaOaepWrap,
  rsaOaepUnwrap,
  toBase64,
  fromBase64,
  utf8Decode,
  utf8Encode,
  type HybridKeyring,
} from "../../core/crypto";
import {
  migrateLegacyBlob,
  sealLegacyRsaDemo,
  type LegacyRsaBlob,
} from "./index";
import {
  createMigrationCheckpoint,
  restoreFromCheckpoint,
} from "../rollback";

export type RsaUsageClass =
  | "direct-data-encryption"
  | "key-transport-envelope"
  | "digital-signature"
  | "certificate-authentication";

export interface RsaUsageAssessment {
  classification: RsaUsageClass;
  canMigrateWithMlKemAlone: false;
  guidance: string[];
  reversible: boolean;
}

/**
 * Classify RSA usage before recommending migration.
 * Switching to ML-KEM does not decrypt historical RSA ciphertext.
 */
export function classifyRsaUsage(hint: {
  purpose?: string;
  hasNestedSymmetric?: boolean;
}): RsaUsageAssessment {
  const purpose = hint.purpose ?? "";

  if (
    purpose === "digital-signature" ||
    purpose === "code-signing" ||
    purpose === "api-authentication"
  ) {
    return {
      classification: "digital-signature",
      canMigrateWithMlKemAlone: false,
      guidance: [
        "Use dual-sign (RSA-PSS + ML-DSA-65); signatures do not re-protect historical ciphertext.",
        "SLH-DSA remains evaluation for firmware/code-signing niches — not the default app signature.",
      ],
      reversible: true,
    };
  }
  if (
    purpose === "certificate-auth" ||
    purpose === "tls" ||
    purpose === "ca-infrastructure"
  ) {
    return {
      classification: "certificate-authentication",
      canMigrateWithMlKemAlone: false,
      guidance: [
        "Certificate/TLS migration is PKI sequencing — not envelope rewrap; never auto-replace production certs.",
      ],
      reversible: true,
    };
  }
  if (
    hint.hasNestedSymmetric ||
    purpose === "key-transport" ||
    purpose === "backup-encryption" ||
    purpose === "database-encryption"
  ) {
    return {
      classification: "key-transport-envelope",
      canMigrateWithMlKemAlone: false,
      guidance: [
        "Preserve DEK; rewrap with hybrid RSA+ML-KEM (transition-only) toward ML-KEM-768; keep original blob until validated.",
        "Urgency rewrap reduces future exposure; it does not un-leak past harvests.",
      ],
      reversible: true,
    };
  }
  return {
    classification: "direct-data-encryption",
    canMigrateWithMlKemAlone: false,
    guidance: [
      "Confirm private key still decrypts.",
      "Decrypt once under authorization, re-encrypt with AES-256-GCM + hybrid/PQ KEM, retain original ciphertext.",
      "ML-KEM cannot open historical RSA-OAEP ciphertext by itself.",
    ],
    reversible: true,
  };
}

export function migrateDirectRsaData(options: {
  plaintext: string;
  keyring?: HybridKeyring;
  authorize: boolean;
  dryRun?: boolean;
}) {
  const keyring = options.keyring ?? createHybridKeyring();
  // Model "direct RSA" as OAEP of a short payload, then demonstrate authorized
  // transition into hybrid envelope while retaining the RSA blob.
  const direct: LegacyRsaBlob = {
    ciphertext: toBase64(
      rsaOaepWrap(keyring.rsa.publicKeyPem, utf8Encode(options.plaintext)),
    ),
    padding: "oaep-sha256",
  };
  // For direct payloads without nested AEAD, migrateLegacyBlob treats unwrap as plaintext DEK —
  // use envelope path via sealLegacyRsaDemo for integrity-preserving migration.
  const legacy = sealLegacyRsaDemo(utf8Encode(options.plaintext), keyring);
  const result = migrateLegacyBlob({
    legacy,
    keyring,
    targetPhase: "hybrid-dual",
    authorize: options.authorize,
    dryRun: options.dryRun ?? !options.authorize,
    actor: "direct-rsa-workflow",
  });
  const checkpoint = createMigrationCheckpoint({
    phaseBefore: "rsa-legacy",
    phaseAfter: "hybrid-dual",
    legacyBlob: legacy,
    hybridEnvelope: result.envelope,
    plaintext: options.plaintext,
  });
  return {
    classification: classifyRsaUsage({ hasNestedSymmetric: true }),
    directRsaBlobRetained: Boolean(direct.ciphertext),
    result,
    checkpoint,
    restore: () => restoreFromCheckpoint({ checkpoint, keyring }),
    proveOriginalPrivateKeyWorks: () =>
      utf8Decode(
        rsaOaepUnwrap(keyring.rsa.privateKeyPem, fromBase64(direct.ciphertext)),
      ) === options.plaintext,
  };
}
