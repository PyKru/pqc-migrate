import { randomBytes, scryptSync, createCipheriv, createDecipheriv } from "node:crypto";
import type { HybridKeyring } from "./types";
import { toBase64, fromBase64, utf8Encode, utf8Decode } from "./encoding";
import { publicKeyringView } from "./keyring";

/**
 * Seal private key material at rest using passphrase-derived AES-256-GCM.
 * Public material remains available for discovery/dashboard use.
 * This is a local protection layer — prefer HSM/KMS for production secrets.
 */
export interface SealedKeyring {
  v: 1;
  id: string;
  createdAt: string;
  kdf: "scrypt";
  saltB64: string;
  nonceB64: string;
  ciphertextB64: string;
  publicView: ReturnType<typeof publicKeyringView>;
}

export interface KeyringSecrets {
  rsaPrivateKeyPem: string;
  kemSecretKeyB64: string;
  signSecretKeyB64: string;
}

function deriveKey(passphrase: string, salt: Buffer): Buffer {
  return scryptSync(passphrase, salt, 32, { N: 16384, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
}

export function extractSecrets(keyring: HybridKeyring): KeyringSecrets {
  return {
    rsaPrivateKeyPem: keyring.rsa.privateKeyPem,
    kemSecretKeyB64: keyring.kem.secretKeyB64,
    signSecretKeyB64: keyring.sign.secretKeyB64,
  };
}

export function sealKeyring(
  keyring: HybridKeyring,
  passphrase: string,
): SealedKeyring {
  if (!passphrase || passphrase.length < 8) {
    throw new Error("Passphrase must be at least 8 characters");
  }
  const salt = randomBytes(16);
  const key = deriveKey(passphrase, salt);
  const nonce = randomBytes(12);
  const secrets = extractSecrets(keyring);
  const plaintext = utf8Encode(JSON.stringify(secrets));
  const cipher = createCipheriv("aes-256-gcm", key, nonce);
  const body = Buffer.concat([cipher.update(Buffer.from(plaintext)), cipher.final()]);
  const tag = cipher.getAuthTag();
  const packed = Buffer.concat([body, tag]);

  return {
    v: 1,
    id: keyring.id,
    createdAt: keyring.createdAt,
    kdf: "scrypt",
    saltB64: toBase64(salt),
    nonceB64: toBase64(nonce),
    ciphertextB64: toBase64(packed),
    publicView: publicKeyringView(keyring),
  };
}

export function unsealKeyring(
  sealed: SealedKeyring,
  passphrase: string,
  publicShell: HybridKeyring,
): HybridKeyring {
  const salt = Buffer.from(fromBase64(sealed.saltB64));
  const key = deriveKey(passphrase, salt);
  const nonce = Buffer.from(fromBase64(sealed.nonceB64));
  const packed = Buffer.from(fromBase64(sealed.ciphertextB64));
  const tag = packed.subarray(packed.length - 16);
  const body = packed.subarray(0, packed.length - 16);
  const decipher = createDecipheriv("aes-256-gcm", key, nonce, {
    authTagLength: 16,
  });
  decipher.setAuthTag(tag);
  const plain = Buffer.concat([decipher.update(body), decipher.final()]);
  const secrets = JSON.parse(utf8Decode(plain)) as KeyringSecrets;

  return {
    ...publicShell,
    id: sealed.id,
    createdAt: sealed.createdAt,
    rsa: {
      ...publicShell.rsa,
      privateKeyPem: secrets.rsaPrivateKeyPem,
    },
    kem: {
      publicKeyB64: publicShell.kem.publicKeyB64,
      secretKeyB64: secrets.kemSecretKeyB64,
    },
    sign: {
      publicKeyB64: publicShell.sign.publicKeyB64,
      secretKeyB64: secrets.signSecretKeyB64,
    },
  };
}

/** Redact secrets for logging — never serialize raw private material. */
export function assertNoSecretLeak(value: unknown): void {
  const s = JSON.stringify(value);
  if (/BEGIN (RSA )?PRIVATE KEY/i.test(s) || /"secretKeyB64"\s*:\s*"[A-Za-z0-9+/=]{40,}"/.test(s)) {
    throw new Error("Secret material must not appear in public/serialized views");
  }
}
