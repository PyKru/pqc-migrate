import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

export function generateDek(): Uint8Array {
  return randomBytes(32);
}

export function generateNonce(): Uint8Array {
  return randomBytes(12);
}

export function aesGcmEncrypt(
  key: Uint8Array,
  nonce: Uint8Array,
  plaintext: Uint8Array,
  aad?: Uint8Array,
): Uint8Array {
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(key), Buffer.from(nonce));
  if (aad?.length) cipher.setAAD(Buffer.from(aad));
  const encrypted = Buffer.concat([
    cipher.update(Buffer.from(plaintext)),
    cipher.final(),
  ]);
  return new Uint8Array(Buffer.concat([encrypted, cipher.getAuthTag()]));
}

export function aesGcmDecrypt(
  key: Uint8Array,
  nonce: Uint8Array,
  ciphertextWithTag: Uint8Array,
  aad?: Uint8Array,
): Uint8Array {
  if (ciphertextWithTag.length < 16) {
    throw new Error("Ciphertext too short for AES-GCM tag");
  }
  const data = Buffer.from(ciphertextWithTag);
  const tag = data.subarray(data.length - 16);
  const encrypted = data.subarray(0, data.length - 16);
  const decipher = createDecipheriv(
    "aes-256-gcm",
    Buffer.from(key),
    Buffer.from(nonce),
    { authTagLength: 16 },
  );
  decipher.setAuthTag(tag);
  if (aad?.length) decipher.setAAD(Buffer.from(aad));
  return new Uint8Array(Buffer.concat([decipher.update(encrypted), decipher.final()]));
}
