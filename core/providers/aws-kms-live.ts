/**
 * Live AWS KMS custody path.
 *
 * ML-KEM keygen stays in-process (FIPS 203 via noble). The secret key is wrapped
 * with AWS KMS Encrypt and only unwrapped inside Decapsulate — never returned
 * from describe APIs. Supports real AWS and LocalStack via PQC_CLOUD_KMS_ENDPOINT.
 */
import {
  DecryptCommand,
  DescribeKeyCommand,
  EncryptCommand,
  KMSClient,
  type KMSClientConfig,
} from "@aws-sdk/client-kms";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { getProvider } from "./noble-provider";
import type { KemId } from "./types";
import { auditEvent } from "../audit/log";

export type AwsKmsLiveRecord = {
  alias: string;
  kemId: KemId;
  publicKeyB64: string;
  ciphertextB64: string;
  keyId: string;
  createdAt: string;
  region: string;
  endpoint?: string;
};

export type AwsKmsDescribe = {
  alias: string;
  kemId: KemId;
  publicKey: Uint8Array;
  createdAt: string;
  provider: "aws-kms";
  exportable: false;
  region: string;
  keyId: string;
  track: "0.2.0-cloud";
  live: true;
  endpointConfigured: boolean;
};

function storeDir() {
  return (
    process.env.PQC_CLOUD_KMS_STORE_DIR ||
    path.join(process.cwd(), ".pqc-migrate", "cloud-kms-aws")
  );
}

function storePath() {
  return path.join(storeDir(), "keys.json");
}

function loadRecords(): Map<string, AwsKmsLiveRecord> {
  const map = new Map<string, AwsKmsLiveRecord>();
  const target = storePath();
  if (!existsSync(target)) return map;
  try {
    const raw = JSON.parse(readFileSync(target, "utf8")) as {
      records?: AwsKmsLiveRecord[];
    };
    for (const r of raw.records ?? []) map.set(r.alias, r);
  } catch {
    /* ignore */
  }
  return map;
}

function persist(records: Map<string, AwsKmsLiveRecord>) {
  mkdirSync(storeDir(), { recursive: true, mode: 0o700 });
  writeFileSync(
    storePath(),
    JSON.stringify({ v: 1, records: [...records.values()] }, null, 2),
    { mode: 0o600 },
  );
}

export function awsKmsConfigFromEnv(): {
  configured: boolean;
  region: string;
  keyId: string | null;
  endpoint: string | null;
  notes: string[];
} {
  const notes: string[] = [];
  const region =
    process.env.PQC_CLOUD_KMS_REGION ||
    process.env.AWS_REGION ||
    process.env.AWS_DEFAULT_REGION ||
    "us-east-1";
  const keyId = process.env.PQC_CLOUD_KMS_KEY_ID || null;
  const endpoint = process.env.PQC_CLOUD_KMS_ENDPOINT || null;
  const accessKey =
    process.env.PQC_CLOUD_KMS_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID;
  if (!keyId) notes.push("PQC_CLOUD_KMS_KEY_ID not set");
  if (!accessKey && !endpoint) {
    notes.push(
      "No PQC_CLOUD_KMS_ACCESS_KEY_ID / AWS_ACCESS_KEY_ID (and no LocalStack endpoint)",
    );
  }
  if (endpoint) notes.push(`Custom KMS endpoint ${endpoint} (LocalStack/compatible)`);
  return {
    configured: Boolean(keyId) && Boolean(accessKey || endpoint),
    region,
    keyId,
    endpoint,
    notes,
  };
}

export function createAwsKmsClient(overrides?: KMSClientConfig): KMSClient {
  const cfg = awsKmsConfigFromEnv();
  const accessKeyId =
    process.env.PQC_CLOUD_KMS_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey =
    process.env.PQC_CLOUD_KMS_SECRET_ACCESS_KEY ||
    process.env.AWS_SECRET_ACCESS_KEY;
  const sessionToken =
    process.env.PQC_CLOUD_KMS_SESSION_TOKEN || process.env.AWS_SESSION_TOKEN;

  const clientConfig: KMSClientConfig = {
    region: cfg.region,
    ...overrides,
  };
  if (cfg.endpoint) {
    clientConfig.endpoint = cfg.endpoint;
    clientConfig.tls = cfg.endpoint.startsWith("https");
  }
  if (accessKeyId && secretAccessKey) {
    clientConfig.credentials = {
      accessKeyId,
      secretAccessKey,
      ...(sessionToken ? { sessionToken } : {}),
    };
  }
  return new KMSClient(clientConfig);
}

export async function awsKmsProbe(client = createAwsKmsClient()): Promise<{
  ok: boolean;
  keyId: string | null;
  detail: string;
}> {
  const cfg = awsKmsConfigFromEnv();
  if (!cfg.keyId) {
    return { ok: false, keyId: null, detail: "PQC_CLOUD_KMS_KEY_ID missing" };
  }
  try {
    const out = await client.send(
      new DescribeKeyCommand({ KeyId: cfg.keyId }),
    );
    const id = out.KeyMetadata?.KeyId ?? cfg.keyId;
    return {
      ok: true,
      keyId: id,
      detail: `DescribeKey ok; state=${out.KeyMetadata?.KeyState ?? "unknown"}`,
    };
  } catch (e) {
    return {
      ok: false,
      keyId: cfg.keyId,
      detail: e instanceof Error ? e.message : String(e),
    };
  }
}

export async function awsKmsCreateKey(
  alias: string,
  kemId: KemId = "ML-KEM-768",
  client = createAwsKmsClient(),
) {
  const cfg = awsKmsConfigFromEnv();
  if (!cfg.keyId) throw new Error("PQC_CLOUD_KMS_KEY_ID required for live AWS KMS");
  const records = loadRecords();
  if (records.has(alias)) throw new Error(`Cloud KMS alias already exists: ${alias}`);

  const { publicKey, secretKey } = getProvider().kem(kemId).keygen();
  const encrypted = await client.send(
    new EncryptCommand({
      KeyId: cfg.keyId,
      Plaintext: Buffer.from(secretKey),
      EncryptionContext: {
        product: "pqc-migrate",
        alias,
        kemId,
      },
    }),
  );
  if (!encrypted.CiphertextBlob) {
    throw new Error("AWS KMS Encrypt returned empty CiphertextBlob");
  }
  const createdAt = new Date().toISOString();
  const record: AwsKmsLiveRecord = {
    alias,
    kemId,
    publicKeyB64: Buffer.from(publicKey).toString("base64"),
    ciphertextB64: Buffer.from(encrypted.CiphertextBlob).toString("base64"),
    keyId: cfg.keyId,
    createdAt,
    region: cfg.region,
    endpoint: cfg.endpoint ?? undefined,
  };
  records.set(alias, record);
  persist(records);
  auditEvent({
    action: "cloud-kms.aws.create",
    dryRun: false,
    authorized: true,
    detail: `AWS KMS–wrapped ML-KEM alias ${alias}`,
    meta: { alias, kemId, keyId: cfg.keyId, live: true },
  });
  return {
    alias,
    kemId,
    publicKey,
    createdAt,
    exportable: false as const,
    provider: "aws-kms" as const,
    region: cfg.region,
    live: true as const,
    track: "0.2.0-cloud" as const,
    keyId: cfg.keyId,
  };
}

export function awsKmsDescribeKey(alias: string): AwsKmsDescribe {
  const rec = loadRecords().get(alias);
  if (!rec) throw new Error(`Unknown AWS KMS alias: ${alias}`);
  return {
    alias: rec.alias,
    kemId: rec.kemId,
    publicKey: Buffer.from(rec.publicKeyB64, "base64"),
    createdAt: rec.createdAt,
    provider: "aws-kms",
    exportable: false,
    region: rec.region,
    keyId: rec.keyId,
    track: "0.2.0-cloud",
    live: true,
    endpointConfigured: Boolean(rec.endpoint),
  };
}

export function awsKmsListAliases(): string[] {
  return [...loadRecords().keys()];
}

export async function awsKmsEncapsulate(alias: string) {
  const rec = loadRecords().get(alias);
  if (!rec) throw new Error(`Unknown AWS KMS alias: ${alias}`);
  const publicKey = Buffer.from(rec.publicKeyB64, "base64");
  const out = getProvider().kem(rec.kemId).encapsulate(publicKey);
  auditEvent({
    action: "cloud-kms.aws.encapsulate",
    dryRun: false,
    authorized: true,
    detail: `Encapsulate to AWS-wrapped alias ${alias}`,
    meta: { alias, live: true },
  });
  return out;
}

export async function awsKmsDecapsulate(
  alias: string,
  cipherText: Uint8Array,
  client = createAwsKmsClient(),
) {
  const rec = loadRecords().get(alias);
  if (!rec) throw new Error(`Unknown AWS KMS alias: ${alias}`);
  const decrypted = await client.send(
    new DecryptCommand({
      CiphertextBlob: Buffer.from(rec.ciphertextB64, "base64"),
      EncryptionContext: {
        product: "pqc-migrate",
        alias,
        kemId: rec.kemId,
      },
    }),
  );
  if (!decrypted.Plaintext) {
    throw new Error("AWS KMS Decrypt returned empty Plaintext");
  }
  const secretKey = new Uint8Array(decrypted.Plaintext);
  try {
    const ss = getProvider()
      .kem(rec.kemId)
      .decapsulate(cipherText, secretKey);
    auditEvent({
      action: "cloud-kms.aws.decapsulate",
      dryRun: false,
      authorized: true,
      detail: `Decapsulate inside AWS KMS boundary for ${alias}`,
      meta: { alias, live: true },
    });
    return ss;
  } finally {
    secretKey.fill(0);
  }
}

export function awsKmsAssertDescribeHasNoSecrets(alias: string) {
  const d = awsKmsDescribeKey(alias);
  const json = JSON.stringify({
    ...d,
    publicKey: Buffer.from(d.publicKey).toString("base64"),
  });
  if (/secretKey|privateKey|ciphertextB64|Plaintext|BEGIN .*PRIVATE/i.test(json)) {
    throw new Error("AWS KMS describe leaked secrets");
  }
  return true;
}
