import { createSign, publicEncrypt, createCipheriv, createHash } from "node:crypto";
// Synthetic demo app — not production code
export function signRsa(data: Buffer) {
  return createSign("RSA-SHA256");
}
export function encapsulate(pub: Buffer, plaintext: Buffer) {
  return publicEncrypt({ key: pub, padding: 4 }, plaintext);
}
export function aesGcm() {
  return createCipheriv("aes-256-gcm", Buffer.alloc(32), Buffer.alloc(12));
}
export function digest(x: Buffer) {
  return createHash("sha256").update(x).digest();
}
// Future PQ
export const PQ_HINT = "ML-KEM-768";
