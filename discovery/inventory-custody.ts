/**
 * Inventory custody receipts (INV-CUST / DIGFORGE residual).
 *
 * Authenticates path+digest bindings used by the exposure integrity gate.
 * A forged inventory `contentFingerprint` alone cannot authorize CONFIRMED —
 * a valid HMAC receipt minted from verified artifact bytes is required.
 *
 * Minting reads/hashes the artifact (via verified snapshot). Process-local key
 * custody applies: an attacker who can call mint and write files can attest
 * those files. Serialized/imported inventory without a valid MAC cannot.
 *
 * Separate from TB-REV-02-R2 (classification rewrite), which remains closed.
 */

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { createVerifiedArtifactSnapshotSync } from "./collectors/passive-network/verified-snapshot";
import type { CryptographicAsset } from "./types";

function artifactBoundPaths(asset: CryptographicAsset): string[] {
  const paths = new Set<string>();
  for (const ev of asset.evidence) {
    if (ev.sourceReference && ev.contentFingerprint) {
      paths.add(ev.sourceReference);
    }
  }
  if (asset.metadata?.sourceArtifactHash) {
    for (const ev of asset.evidence) {
      if (ev.sourceReference) paths.add(ev.sourceReference);
    }
  }
  return [...paths].sort();
}

export const INVENTORY_CUSTODY_KIND = "pqc-migrate-inventory-custody-receipt" as const;

export interface InventoryCustodyReceipt {
  kind: typeof INVENTORY_CUSTODY_KIND;
  v: 1;
  sourcePath: string;
  contentSha256: string;
  byteLength: number;
  mintedAt: string;
  /** HMAC-SHA256 hex over canonical binding. */
  mac: string;
}

let processKey: Buffer | null = null;

function loadOrCreateKey(): Buffer {
  if (processKey && processKey.length >= 32) return processKey;
  const fromEnv = process.env.PQC_INVENTORY_CUSTODY_KEY?.trim();
  if (fromEnv) {
    const buf = Buffer.from(fromEnv, "base64");
    if (buf.length >= 32) {
      processKey = buf;
      return processKey;
    }
  }
  processKey = randomBytes(32);
  return processKey;
}

/** Test/lab helper: install a fixed custody key (base64). */
export function setInventoryCustodyKeyForTests(base64Key: string): void {
  const buf = Buffer.from(base64Key, "base64");
  if (buf.length < 32) {
    throw new Error("inventory custody test key must decode to >= 32 bytes");
  }
  processKey = buf;
}

/** Reset ephemeral key (tests). */
export function resetInventoryCustodyKeyForTests(): void {
  processKey = null;
}

function bindingPayload(r: Omit<InventoryCustodyReceipt, "mac" | "kind" | "v">): string {
  return [r.sourcePath, r.contentSha256, String(r.byteLength), r.mintedAt].join("|");
}

function macBinding(
  key: Buffer,
  fields: Omit<InventoryCustodyReceipt, "mac" | "kind" | "v">,
): string {
  return createHmac("sha256", key).update(bindingPayload(fields)).digest("hex");
}

/**
 * Mint a custody receipt by reading and hashing the artifact bytes.
 * Does not accept a caller-supplied digest as authoritative.
 */
export function mintInventoryCustodyReceiptForArtifact(
  sourcePath: string,
  options?: { maxBytes?: number; mintedAt?: string },
): InventoryCustodyReceipt {
  const snap = createVerifiedArtifactSnapshotSync(sourcePath, {
    maxBytes: options?.maxBytes,
  });
  if (!snap.sha256) {
    throw new Error(
      `inventory custody mint failed for ${sourcePath}: ${snap.status} — ${snap.detail}`,
    );
  }
  const key = loadOrCreateKey();
  const fields = {
    sourcePath,
    contentSha256: snap.sha256,
    byteLength: snap.byteLength,
    mintedAt: options?.mintedAt ?? snap.verifiedAt,
  };
  return {
    kind: INVENTORY_CUSTODY_KIND,
    v: 1,
    ...fields,
    mac: macBinding(key, fields),
  };
}

export function verifyInventoryCustodyReceipt(
  receipt: InventoryCustodyReceipt,
  expected: { sourcePath: string; contentSha256: string },
): { ok: boolean; detail: string } {
  if (receipt.kind !== INVENTORY_CUSTODY_KIND || receipt.v !== 1) {
    return { ok: false, detail: "inventory custody receipt kind/version invalid" };
  }
  if (receipt.sourcePath !== expected.sourcePath) {
    return { ok: false, detail: "inventory custody receipt path mismatch" };
  }
  if (receipt.contentSha256 !== expected.contentSha256) {
    return { ok: false, detail: "inventory custody receipt digest mismatch" };
  }
  const key = loadOrCreateKey();
  const expectMac = macBinding(key, {
    sourcePath: receipt.sourcePath,
    contentSha256: receipt.contentSha256,
    byteLength: receipt.byteLength,
    mintedAt: receipt.mintedAt,
  });
  try {
    const a = Buffer.from(expectMac, "hex");
    const b = Buffer.from(receipt.mac, "hex");
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      return { ok: false, detail: "inventory custody receipt MAC invalid" };
    }
  } catch {
    return { ok: false, detail: "inventory custody receipt MAC invalid" };
  }
  return { ok: true, detail: "inventory custody receipt ok" };
}

export function findCustodyReceiptForBinding(
  receipts: InventoryCustodyReceipt[] | undefined,
  sourcePath: string,
  contentSha256: string,
): InventoryCustodyReceipt | undefined {
  if (!receipts?.length) return undefined;
  return receipts.find(
    (r) => r.sourcePath === sourcePath && r.contentSha256 === contentSha256,
  );
}

/** Mint receipts for every artifact-bound path on the given assets (ingest/demo helper). */
export function mintInventoryCustodyReceiptsForAssets(
  assets: CryptographicAsset[],
  options?: { maxBytes?: number },
): InventoryCustodyReceipt[] {
  const out: InventoryCustodyReceipt[] = [];
  const seen = new Set<string>();
  for (const asset of assets) {
    for (const sourcePath of artifactBoundPaths(asset)) {
      if (!sourcePath || seen.has(sourcePath)) continue;
      seen.add(sourcePath);
      try {
        out.push(mintInventoryCustodyReceiptForArtifact(sourcePath, options));
      } catch {
        // Missing/unreadable paths are omitted; assess fails closed without a receipt.
      }
    }
  }
  return out;
}
