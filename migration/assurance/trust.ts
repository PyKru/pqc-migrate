/**
 * Evidence authenticity trust anchor (store-local HMAC receipt).
 *
 * Layer 2 of the three-layer model:
 *   1. Execution integrity (runner)
 *   2. Evidence authenticity (this receipt under private/)
 *   3. Independent policy verification (verify.ts live checks)
 *
 * The HMAC key lives under private/ — rewriting public evidence+manifest
 * without the key fails authenticity. Full private/ compromise implies
 * keyring compromise; policy layer still rejects unauthorized downgrades.
 */
import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { existsSync } from "node:fs";
import path from "node:path";
import { atomicWrite, readFileNoFollow } from "./store";
import {
  AssurancePathError,
  assertNotSymlink,
  assertStoreBoundary,
  containedArtifactPath,
} from "./paths";
import type { AssuranceOperationEvidence } from "./types";

export const TRUST_KEY_FILE = "trust.key";
export const TRUST_RECEIPT_FILE = "trust-receipt.json";

export interface AssuranceTrustReceipt {
  kind: "migration-assurance-trust-receipt";
  v: 1;
  operationId: string;
  runId: string;
  evidenceContentSha256: string;
  policyFingerprint: string;
  requestedAlgorithm: string;
  negotiatedAlgorithm: string;
  providerId: string;
  keyringPublicFingerprint: string;
  checkpointId: string | null;
  status: AssuranceOperationEvidence["status"];
  /** HMAC-SHA256 hex over canonical binding. */
  mac: string;
}

function bindingPayload(r: Omit<AssuranceTrustReceipt, "mac" | "kind" | "v">): string {
  return [
    r.operationId,
    r.runId,
    r.evidenceContentSha256,
    r.policyFingerprint,
    r.requestedAlgorithm,
    r.negotiatedAlgorithm,
    r.providerId,
    r.keyringPublicFingerprint,
    r.checkpointId ?? "",
    r.status,
  ].join("|");
}

function readTrustKey(storePath: string): Buffer | null {
  const base = assertStoreBoundary(storePath);
  const keyPath = path.join(base, "private", TRUST_KEY_FILE);
  if (!existsSync(keyPath)) return null;
  assertNotSymlink(keyPath, "trust.key");
  return Buffer.from(readFileNoFollow(keyPath).toString("utf8").trim(), "base64");
}

export function ensureTrustKey(storePath: string): Buffer {
  const existing = readTrustKey(storePath);
  if (existing && existing.length >= 32) {
    return existing;
  }
  const key = randomBytes(32);
  const target = containedArtifactPath(
    storePath,
    path.join("private", TRUST_KEY_FILE),
  );
  atomicWrite(target, key.toString("base64"), 0o600);
  return key;
}

export function macTrustBinding(
  key: Buffer,
  fields: Omit<AssuranceTrustReceipt, "mac" | "kind" | "v">,
): string {
  return createHmac("sha256", key)
    .update(bindingPayload(fields))
    .digest("hex");
}

export function writeTrustReceipt(
  storePath: string,
  evidence: AssuranceOperationEvidence,
): AssuranceTrustReceipt {
  const key = ensureTrustKey(storePath);
  const fields = {
    operationId: evidence.operationId,
    runId: evidence.runId,
    evidenceContentSha256: evidence.contentSha256,
    policyFingerprint: evidence.policy.fingerprint,
    requestedAlgorithm: evidence.policy.requestedAlgorithm,
    negotiatedAlgorithm: evidence.policy.negotiatedAlgorithm,
    providerId: evidence.provider.providerId,
    keyringPublicFingerprint: evidence.provider.keyringPublicFingerprint,
    checkpointId: evidence.checkpointId,
    status: evidence.status,
  };
  const receipt: AssuranceTrustReceipt = {
    kind: "migration-assurance-trust-receipt",
    v: 1,
    ...fields,
    mac: macTrustBinding(key, fields),
  };
  const target = containedArtifactPath(
    storePath,
    path.join("private", TRUST_RECEIPT_FILE),
  );
  atomicWrite(target, JSON.stringify(receipt, null, 2), 0o600);
  return receipt;
}

export function readTrustReceipt(
  storePath: string,
): AssuranceTrustReceipt | null {
  const base = assertStoreBoundary(storePath);
  const p = path.join(base, "private", TRUST_RECEIPT_FILE);
  if (!existsSync(p)) return null;
  assertNotSymlink(p, "trust-receipt.json");
  return JSON.parse(
    readFileNoFollow(p).toString("utf8"),
  ) as AssuranceTrustReceipt;
}

export function verifyTrustReceipt(
  storePath: string,
  evidence: AssuranceOperationEvidence,
): { ok: boolean; detail: string } {
  let key: Buffer | null;
  try {
    key = readTrustKey(storePath);
  } catch (err) {
    if (err instanceof AssurancePathError) {
      return { ok: false, detail: `trust key path unsafe: ${err.reason}` };
    }
    throw err;
  }
  if (!key) {
    return { ok: false, detail: "trust.key missing — authenticity anchor absent" };
  }
  let receipt: AssuranceTrustReceipt | null;
  try {
    receipt = readTrustReceipt(storePath);
  } catch (err) {
    if (err instanceof AssurancePathError) {
      return { ok: false, detail: `trust receipt path unsafe: ${err.reason}` };
    }
    throw err;
  }
  if (!receipt || receipt.kind !== "migration-assurance-trust-receipt") {
    return { ok: false, detail: "trust-receipt.json missing or invalid" };
  }
  const fields = {
    operationId: receipt.operationId,
    runId: receipt.runId,
    evidenceContentSha256: receipt.evidenceContentSha256,
    policyFingerprint: receipt.policyFingerprint,
    requestedAlgorithm: receipt.requestedAlgorithm,
    negotiatedAlgorithm: receipt.negotiatedAlgorithm,
    providerId: receipt.providerId,
    keyringPublicFingerprint: receipt.keyringPublicFingerprint,
    checkpointId: receipt.checkpointId,
    status: receipt.status,
  };
  const expectedMac = macTrustBinding(key, fields);
  const a = Buffer.from(expectedMac, "utf8");
  const b = Buffer.from(receipt.mac, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    return { ok: false, detail: "trust receipt MAC mismatch" };
  }
  if (receipt.evidenceContentSha256 !== evidence.contentSha256) {
    return {
      ok: false,
      detail: "trust receipt contentSha256 does not match evidence",
    };
  }
  if (receipt.operationId !== evidence.operationId) {
    return { ok: false, detail: "trust receipt operationId mismatch" };
  }
  if (receipt.runId !== evidence.runId) {
    return { ok: false, detail: "trust receipt runId mismatch" };
  }
  if (receipt.negotiatedAlgorithm !== evidence.policy.negotiatedAlgorithm) {
    return { ok: false, detail: "trust receipt negotiatedAlgorithm mismatch" };
  }
  if (receipt.policyFingerprint !== evidence.policy.fingerprint) {
    return { ok: false, detail: "trust receipt policyFingerprint mismatch" };
  }
  if (
    receipt.keyringPublicFingerprint !==
    evidence.provider.keyringPublicFingerprint
  ) {
    return { ok: false, detail: "trust receipt keyring fingerprint mismatch" };
  }
  return { ok: true, detail: "trust receipt MAC ok" };
}
