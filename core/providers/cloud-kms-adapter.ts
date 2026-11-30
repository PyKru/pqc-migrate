/**
 * Cloud KMS adapter track (Wave 4 / Enterprise Pilot Readiness).
 *
 * Account-less **mock** behind the same alias/handle interface as local-sealed KMS.
 * This is scaffolding toward gates/hsm-kms `0.2.0-cloud` — not a live AWS/GCP/Azure
 * integration and not a claim that cloud custody is released.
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
import type { KemId } from "./types";
import { auditEvent } from "../audit/log";

export const CLOUD_KMS_TRACK = {
  productId: "enterprise-key-custody",
  /** Gate promotion target — not current release. */
  promotionTarget: "0.2.0-cloud",
  /** Current platform custody product remains software-sealed. */
  currentProductVersion: "0.1.0-software-sealed+pkcs11-softhsm",
  hardwareCloudRelease: "not-released" as const,
  adapterId: "cloud-kms-mock",
  liveVendors: [] as const,
  note: "Mock only. Prefer one real cloud KMS behind this alias interface before promoting GATE.md.",
};

export interface CloudKmsDescribe {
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

const MOCK_REGION = "mock-us-east-1";

function mockAlias(alias: string): string {
  return `cloud-mock/${alias}`;
}

/** Create a mock cloud-shaped alias (backed by local sealed store). */
export function cloudKmsCreateKey(alias: string, kemId: KemId = "ML-KEM-768") {
  const created = kmsCreateKey(mockAlias(alias), kemId);
  auditEvent({
    action: "cloud-kms.mock.create",
    dryRun: true,
    authorized: true,
    detail: `Mock cloud KMS alias ${alias} (not a live vendor)`,
    meta: { alias, provider: CLOUD_KMS_TRACK.adapterId, live: false },
  });
  return {
    ...created,
    alias,
    provider: CLOUD_KMS_TRACK.adapterId,
    region: MOCK_REGION,
    live: false as const,
    track: CLOUD_KMS_TRACK.promotionTarget,
  };
}

export function cloudKmsDescribeKey(alias: string): CloudKmsDescribe {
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
  return kmsListAliases()
    .filter((a) => a.startsWith("cloud-mock/"))
    .map((a) => a.slice("cloud-mock/".length));
}

export function cloudKmsEncapsulate(alias: string) {
  return kmsEncapsulate(mockAlias(alias));
}

export function cloudKmsDecapsulate(alias: string, cipherText: Uint8Array) {
  return kmsDecapsulate(mockAlias(alias), cipherText);
}

export function cloudKmsAssertDescribeHasNoSecrets(alias: string) {
  // Assert both mock view and underlying sealed describe.
  const json = JSON.stringify(cloudKmsDescribeKey(alias));
  if (/secretKey|privateKey|sealedSecret|BEGIN .*PRIVATE/i.test(json)) {
    throw new Error("Cloud KMS mock describe leaked secrets");
  }
  return kmsAssertDescribeHasNoSecrets(mockAlias(alias));
}

export function cloudKmsTrackStatus() {
  return {
    ...CLOUD_KMS_TRACK,
    interfaceReady: true,
    liveIntegration: false,
    evidenceHint: "docs/evidence/cloud-kms-mock-latest.json",
    auditIdSample: createHash("sha256")
      .update(`cloud-kms-mock:${randomBytes(4).toString("hex")}`)
      .digest("hex")
      .slice(0, 16),
  };
}
