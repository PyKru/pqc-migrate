import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
  scryptSync,
} from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { getProvider, registerProvider } from "./noble-provider";
import type { KemId } from "./types";
import { auditEvent } from "../audit/log";

/**
 * Local sealed KMS adapter (cloud-KMS shaped API).
 * Decapsulation happens inside the boundary; secret keys are never returned.
 * Persist sealed key material under .pqc-migrate/kms with mode 0o600.
 * Not a cloud vendor KMS and not FIPS-validated.
 */

interface KmsRecord {
  alias: string;
  kemId: KemId;
  publicKeyB64: string;
  sealedSecretB64: string;
  createdAt: string;
}

interface LiveKey extends KmsRecord {
  publicKey: Uint8Array;
  secretKey: Uint8Array;
}

const keys = new Map<string, LiveKey>();

function storeDir() {
  return (
    process.env.PQC_KMS_STORE_DIR ||
    path.join(process.cwd(), ".pqc-migrate", "kms")
  );
}

function masterKey(): Buffer {
  const pass =
    process.env.PQC_KMS_MASTER_KEY ||
    "pqc-migrate-dev-kms-master-not-for-production";
  return scryptSync(pass, "pqc-migrate-kms-v1", 32);
}

function seal(secretKey: Uint8Array): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", masterKey(), iv);
  const ct = Buffer.concat([cipher.update(Buffer.from(secretKey)), cipher.final()]);
  const tag = cipher.getAuthTag();
  return Buffer.concat([iv, tag, ct]).toString("base64");
}

function unseal(sealedB64: string): Uint8Array {
  const buf = Buffer.from(sealedB64, "base64");
  const iv = buf.subarray(0, 12);
  const tag = buf.subarray(12, 28);
  const ct = buf.subarray(28);
  const decipher = createDecipheriv("aes-256-gcm", masterKey(), iv, {
    authTagLength: 16,
  });
  decipher.setAuthTag(tag);
  return new Uint8Array(
    Buffer.concat([decipher.update(ct), decipher.final()]),
  );
}

function persist() {
  const dir = storeDir();
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const records: KmsRecord[] = [...keys.values()].map((k) => ({
    alias: k.alias,
    kemId: k.kemId,
    publicKeyB64: k.publicKeyB64,
    sealedSecretB64: k.sealedSecretB64,
    createdAt: k.createdAt,
  }));
  writeFileSync(path.join(dir, "keys.json"), JSON.stringify({ v: 1, records }, null, 2), {
    mode: 0o600,
  });
}

function load() {
  const target = path.join(storeDir(), "keys.json");
  if (!existsSync(target)) return;
  try {
    const raw = JSON.parse(readFileSync(target, "utf8")) as {
      records?: KmsRecord[];
    };
    for (const r of raw.records ?? []) {
      keys.set(r.alias, {
        ...r,
        publicKey: Buffer.from(r.publicKeyB64, "base64"),
        secretKey: unseal(r.sealedSecretB64),
      });
    }
  } catch {
    /* ignore */
  }
}

load();

export function kmsCreateKey(alias: string, kemId: KemId = "ML-KEM-768") {
  if (keys.has(alias)) throw new Error(`KMS alias already exists: ${alias}`);
  const { publicKey, secretKey } = getProvider().kem(kemId).keygen();
  const createdAt = new Date().toISOString();
  const sealedSecretB64 = seal(secretKey);
  keys.set(alias, {
    alias,
    kemId,
    publicKeyB64: Buffer.from(publicKey).toString("base64"),
    sealedSecretB64,
    createdAt,
    publicKey,
    secretKey,
  });
  persist();
  auditEvent({
    action: "kms.create",
    dryRun: false,
    authorized: true,
    detail: `Created KMS alias ${alias} (${kemId})`,
    meta: { alias, kemId },
  });
  return {
    alias,
    kemId,
    publicKey,
    createdAt,
    exportable: false as const,
  };
}

export function kmsDescribeKey(alias: string) {
  const key = keys.get(alias);
  if (!key) throw new Error(`Unknown KMS alias: ${alias}`);
  return {
    alias: key.alias,
    kemId: key.kemId,
    publicKey: key.publicKey,
    createdAt: key.createdAt,
    provider: "local-sealed-kms",
    exportable: false as const,
  };
}

export function kmsListAliases() {
  return [...keys.keys()];
}

export function kmsEncapsulate(alias: string) {
  const key = keys.get(alias);
  if (!key) throw new Error(`Unknown KMS alias: ${alias}`);
  const out = getProvider().kem(key.kemId).encapsulate(key.publicKey);
  auditEvent({
    action: "kms.encapsulate",
    dryRun: false,
    authorized: true,
    detail: `Encapsulate to ${alias}`,
    meta: { alias },
  });
  return out;
}

/** Decapsulate inside the KMS boundary — secret key never leaves. */
export function kmsDecapsulate(alias: string, cipherText: Uint8Array) {
  const key = keys.get(alias);
  if (!key) throw new Error(`Unknown KMS alias: ${alias}`);
  const ss = getProvider().kem(key.kemId).decapsulate(cipherText, key.secretKey);
  auditEvent({
    action: "kms.decapsulate",
    dryRun: false,
    authorized: true,
    detail: `Decapsulate inside KMS for ${alias}`,
    meta: { alias },
  });
  return ss;
}

export function kmsAuditId(alias: string, op: string) {
  return createHash("sha256")
    .update(`${alias}:${op}:${randomBytes(8).toString("hex")}`)
    .digest("hex")
    .slice(0, 16);
}

export function kmsAssertDescribeHasNoSecrets(alias: string) {
  const d = kmsDescribeKey(alias);
  const json = JSON.stringify(d);
  if (/secretKey|privateKey|sealedSecret/i.test(json)) {
    throw new Error("KMS describe leaked sealed/secret fields");
  }
  return true;
}

registerProvider({
  id: "local-sealed-kms",
  label: "Local sealed KMS (alias wrap/unwrap, non-exportable)",
  kem() {
    throw new Error("Use kmsCreateKey / kmsEncapsulate / kmsDecapsulate by alias");
  },
  signature() {
    throw new Error("KMS adapter is KEM wrap/unwrap oriented in v0.1.x");
  },
});
