/**
 * Cloud KMS adapter track — mock + live AWS (or LocalStack) behind one alias API.
 *
 * - mock: account-less local sealed store (`cloud-kms-mock`)
 * - aws: ML-KEM secrets wrapped by AWS KMS Encrypt/Decrypt (`aws-kms`)
 *
 * GATE `0.2.0-cloud` requires mock evidence + one live soak pack (AWS or LocalStack).
 */
import { createHash, randomBytes } from "node:crypto";
import {
  kmsAssertDescribeHasNoSecrets,
  kmsCreateKey,
  kmsDecapsulate,
  kmsDescribeKey,
  kmsEncapsulate,
  kmsListAliases,
} from "./kms-adapter";
import {
  awsKmsAssertDescribeHasNoSecrets,
  awsKmsConfigFromEnv,
  awsKmsCreateKey,
  awsKmsDecapsulate,
  awsKmsDescribeKey,
  awsKmsEncapsulate,
  awsKmsListAliases,
  awsKmsProbe,
  type AwsKmsDescribe,
} from "./aws-kms-live";
import type { KemId } from "./types";
import { auditEvent } from "../audit/log";
import {
  CRI_CLOUD_KMS_HONESTY_ID,
  assertCloudKmsHonesty,
  cloudKmsHonestyBanners,
} from "./cloud-kms-honesty";

export type CloudKmsBackend = "mock" | "aws";

export const CLOUD_KMS_TRACK = {
  productId: "enterprise-key-custody",
  promotionTarget: "0.2.0-cloud",
  currentProductVersion: "0.1.0-software-sealed+pkcs11-softhsm+cloud-kms",
  hardwareCloudRelease: "adapter-ready" as const,
  adapterId: "cloud-kms",
  liveVendors: ["aws"] as const,
  note: "Prefer AWS KMS (or LocalStack soak) behind this alias interface. Mock remains for account-less CI.",
};

export interface CloudKmsMockDescribe {
  alias: string;
  kemId: KemId;
  publicKey: Uint8Array;
  createdAt: string;
  provider: "cloud-kms-mock";
  exportable: false;
  region: string;
  track: typeof CLOUD_KMS_TRACK.promotionTarget;
  live: false;
}

export type CloudKmsDescribe = CloudKmsMockDescribe | AwsKmsDescribe;

const MOCK_REGION = "mock-us-east-1";

function mockAlias(alias: string): string {
  return `cloud-mock/${alias}`;
}

/** Resolve backend: explicit PQC_CLOUD_KMS_PROVIDER, else aws if configured, else mock. */
export function resolveCloudKmsBackend(): CloudKmsBackend {
  const forced = (process.env.PQC_CLOUD_KMS_PROVIDER || "").toLowerCase();
  if (forced === "aws" || forced === "mock") return forced;
  return awsKmsConfigFromEnv().configured ? "aws" : "mock";
}

export async function cloudKmsCreateKey(
  alias: string,
  kemId: KemId = "ML-KEM-768",
) {
  if (resolveCloudKmsBackend() === "aws") {
    return awsKmsCreateKey(alias, kemId);
  }
  const created = kmsCreateKey(mockAlias(alias), kemId);
  auditEvent({
    action: "cloud-kms.mock.create",
    dryRun: true,
    authorized: true,
    detail: `Mock cloud KMS alias ${alias} (not a live vendor)`,
    meta: { alias, provider: "cloud-kms-mock", live: false },
  });
  return {
    ...created,
    alias,
    provider: "cloud-kms-mock" as const,
    region: MOCK_REGION,
    live: false as const,
    track: CLOUD_KMS_TRACK.promotionTarget,
  };
}

export function cloudKmsDescribeKey(alias: string): CloudKmsDescribe {
  if (resolveCloudKmsBackend() === "aws") {
    return awsKmsDescribeKey(alias);
  }
  const d = kmsDescribeKey(mockAlias(alias));
  return {
    alias,
    kemId: d.kemId,
    publicKey: d.publicKey,
    createdAt: d.createdAt,
    provider: "cloud-kms-mock",
    exportable: false,
    region: MOCK_REGION,
    track: CLOUD_KMS_TRACK.promotionTarget,
    live: false,
  };
}

export function cloudKmsListAliases(): string[] {
  if (resolveCloudKmsBackend() === "aws") return awsKmsListAliases();
  return kmsListAliases()
    .filter((a) => a.startsWith("cloud-mock/"))
    .map((a) => a.slice("cloud-mock/".length));
}

export async function cloudKmsEncapsulate(alias: string) {
  if (resolveCloudKmsBackend() === "aws") return awsKmsEncapsulate(alias);
  return kmsEncapsulate(mockAlias(alias));
}

export async function cloudKmsDecapsulate(
  alias: string,
  cipherText: Uint8Array,
) {
  if (resolveCloudKmsBackend() === "aws") {
    return awsKmsDecapsulate(alias, cipherText);
  }
  return kmsDecapsulate(mockAlias(alias), cipherText);
}

export function cloudKmsAssertDescribeHasNoSecrets(alias: string) {
  if (resolveCloudKmsBackend() === "aws") {
    return awsKmsAssertDescribeHasNoSecrets(alias);
  }
  const json = JSON.stringify({
    ...cloudKmsDescribeKey(alias),
    publicKey: "redacted",
  });
  if (/secretKey|privateKey|sealedSecret|BEGIN .*PRIVATE/i.test(json)) {
    throw new Error("Cloud KMS mock describe leaked secrets");
  }
  return kmsAssertDescribeHasNoSecrets(mockAlias(alias));
}

export async function cloudKmsTrackStatus() {
  const backend = resolveCloudKmsBackend();
  const aws = awsKmsConfigFromEnv();
  let liveProbe: { ok: boolean; detail: string } | null = null;
  if (backend === "aws" && aws.configured) {
    liveProbe = await awsKmsProbe();
  }
  const localStack = Boolean(process.env.PQC_CLOUD_KMS_ENDPOINT);
  const honestyBanners = cloudKmsHonestyBanners({ backend, localStack });
  const status = {
    ...CLOUD_KMS_TRACK,
    backend,
    interfaceReady: true,
    liveIntegration: backend === "aws" && Boolean(liveProbe?.ok),
    awsConfigured: aws.configured,
    awsNotes: aws.notes,
    liveProbe,
    evidenceHint:
      backend === "aws"
        ? "docs/evidence/cloud-kms-soak-latest.json"
        : "docs/evidence/cloud-kms-mock-latest.json",
    honestyId: CRI_CLOUD_KMS_HONESTY_ID,
    honestyBanners,
    liveServiceVerified: false as const,
    gatePromoted: false as const,
    wholeProductFips1403Claimed: false as const,
    auditIdSample: createHash("sha256")
      .update(`cloud-kms:${backend}:${randomBytes(4).toString("hex")}`)
      .digest("hex")
      .slice(0, 16),
  };
  assertCloudKmsHonesty({
    backend,
    provider: backend === "mock" ? "cloud-kms-mock" : "aws-kms",
    live: backend === "mock" ? false : undefined,
    mode: backend === "mock" ? "fixture-mock" : "live",
    localStack,
    promotionEligible: backend === "mock" ? false : undefined,
    gatePromoted: status.gatePromoted,
    wholeProductFips1403Claimed: status.wholeProductFips1403Claimed,
    liveServiceVerified: status.liveServiceVerified,
    notes: honestyBanners,
  });
  return status;
}
