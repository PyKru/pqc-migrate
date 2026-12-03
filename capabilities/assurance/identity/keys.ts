/**
 * Review attestation signing key custody — software-protected Ed25519.
 * Distinguishes local software keys from hardware-backed (not claimed here).
 
 *
 * SoT after CRI-TRANSFORM-01-B72 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/identity/` (compat re-export retained at old path).
 * Does not weaken evidence isolation / identity / auth, rewrite verdicts,
 * reopen CRI-00 EXTERNAL_HOLD, or invent ACCEPTED_RISK owners.
*/
import { ed25519 } from "@noble/curves/ed25519.js";
import { mkdirSync, writeFileSync, readFileSync, existsSync, chmodSync } from "node:fs";
import path from "node:path";
import type { SigningKeyRecord } from "./types";

function b64(buf: Uint8Array): string {
  return Buffer.from(buf).toString("base64");
}

function fromB64(s: string): Uint8Array {
  return new Uint8Array(Buffer.from(s, "base64"));
}

export class ReviewSigningKeyStore {
  private keys = new Map<string, SigningKeyRecord>();
  private activeKeyId: string | null = null;

  constructor(private readonly storeDir?: string) {
    if (storeDir) {
      mkdirSync(storeDir, { recursive: true, mode: 0o700 });
      this.load();
    }
  }

  generateKey(keyId?: string): SigningKeyRecord {
    const id = keyId ?? `review-signing-key-${Date.now()}`;
    const privateKey = ed25519.utils.randomSecretKey();
    const publicKey = ed25519.getPublicKey(privateKey);
    const record: SigningKeyRecord = {
      keyId: id,
      algorithm: "Ed25519",
      publicKeyBase64: b64(publicKey),
      privateKeyBase64: b64(privateKey),
      createdAt: new Date().toISOString(),
      hardwareBacked: false,
    };
    this.keys.set(id, record);
    this.activeKeyId = id;
    this.persist();
    return { ...record, privateKeyBase64: undefined };
  }

  getActiveKeyId(): string {
    if (!this.activeKeyId) {
      throw Object.assign(new Error("no active signing key"), {
        code: "UNKNOWN_KEY",
      });
    }
    return this.activeKeyId;
  }

  getPublicKey(keyId: string): Uint8Array {
    const k = this.keys.get(keyId);
    if (!k) {
      throw Object.assign(new Error("unknown signing key"), {
        code: "UNKNOWN_KEY",
      });
    }
    return fromB64(k.publicKeyBase64);
  }

  isRevoked(keyId: string): boolean {
    return Boolean(this.keys.get(keyId)?.revokedAt);
  }

  sign(keyId: string, message: Uint8Array): string {
    const k = this.keys.get(keyId);
    if (!k || !k.privateKeyBase64) {
      throw Object.assign(new Error("unknown signing key"), {
        code: "UNKNOWN_KEY",
      });
    }
    if (k.revokedAt) {
      throw Object.assign(new Error("signing key revoked"), {
        code: "REVOKED_SIGNING_KEY",
      });
    }
    const sig = ed25519.sign(message, fromB64(k.privateKeyBase64));
    return b64(sig);
  }

  verify(keyId: string, message: Uint8Array, signatureB64: string): boolean {
    const k = this.keys.get(keyId);
    if (!k) return false;
    try {
      return ed25519.verify(
        fromB64(signatureB64),
        message,
        fromB64(k.publicKeyBase64),
      );
    } catch {
      return false;
    }
  }

  rotate(): SigningKeyRecord {
    return this.generateKey(`review-signing-key-${Date.now()}`);
  }

  revoke(keyId: string, reason: string): void {
    const k = this.keys.get(keyId);
    if (!k) {
      throw Object.assign(new Error("unknown signing key"), {
        code: "UNKNOWN_KEY",
      });
    }
    k.revokedAt = new Date().toISOString();
    k.revokedReason = reason;
    // Wipe private material on revoke
    delete k.privateKeyBase64;
    if (this.activeKeyId === keyId) {
      this.activeKeyId = null;
    }
    this.persist();
  }

  listPublicKeys(): Omit<SigningKeyRecord, "privateKeyBase64">[] {
    return [...this.keys.values()].map((rec) => {
      const { privateKeyBase64, ...pub } = rec;
      void privateKeyBase64;
      return pub;
    });
  }

  private persist(): void {
    if (!this.storeDir) return;
    const file = path.join(this.storeDir, "signing-keys.json");
    const payload = {
      activeKeyId: this.activeKeyId,
      keys: [...this.keys.values()],
    };
    writeFileSync(file, JSON.stringify(payload, null, 2), { mode: 0o600 });
    try {
      chmodSync(file, 0o600);
    } catch {
      /* ignore */
    }
  }

  private load(): void {
    if (!this.storeDir) return;
    const file = path.join(this.storeDir, "signing-keys.json");
    if (!existsSync(file)) return;
    const payload = JSON.parse(readFileSync(file, "utf8")) as {
      activeKeyId: string | null;
      keys: SigningKeyRecord[];
    };
    for (const k of payload.keys) {
      this.keys.set(k.keyId, k);
    }
    this.activeKeyId = payload.activeKeyId;
  }
}
