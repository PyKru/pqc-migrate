/**
 * CRI-RI broker custody receipt crypto + provenance parsers — SoT after
 * CRI-TRANSFORM-01-B21 leaf extract.
 *
 * Extracted from `cri/broker-custody-receipt.ts` (compatibility re-export
 * retained at old path). Kept free of elevate/attach side effects and
 * lifecycle imports (acyclic). Does not expand CRI-01/02 assurance claims;
 * does not reopen holds or weaken evidence isolation.
 */

import { createHmac, timingSafeEqual } from "node:crypto";
import { CriDomainError } from "./errors";

/** Mirrors lifecycle BROKER_EVIDENCE_ID_RE (kept local to avoid import cycles). */
const BROKER_EVIDENCE_ID_RE = /^evd-[0-9a-f]{32}$/i;
const BROKER_EVIDENCE_ID_NOTE_RE = /^brokerEvidenceId=evd-[0-9a-f]{32}$/i;

export const BROKER_CUSTODY_DIGEST_NOTE_RE =
  /^brokerCustodyDigest=[0-9a-f]{64}$/i;
export const BROKER_CUSTODY_ISSUED_AT_NOTE_RE =
  /^brokerCustodyIssuedAt=\d{4}-\d{2}-\d{2}T/;
export const BROKER_CUSTODY_RECEIPT_NOTE_RE =
  /^brokerCustodyReceipt=v1:[0-9a-f]{64}$/i;

export interface BrokerCustodyReceiptParts {
  evidenceId: string;
  digest: string;
  issuedAt: string;
  receiptMac: string;
}

function custodyReceiptPayload(
  evidenceId: string,
  digest: string,
  issuedAt: string,
): string {
  return [
    "n-crcr7-a1-custody-v1",
    evidenceId.toLowerCase(),
    digest.toLowerCase(),
    issuedAt,
  ].join("\n");
}

/** Issue HMAC custody receipt (requires broker deployment token). */
export function issueBrokerCustodyReceipt(
  token: string,
  evidenceId: string,
  digest: string,
  issuedAt: string,
): string {
  if (!BROKER_EVIDENCE_ID_RE.test(evidenceId)) {
    throw new CriDomainError(
      "INVALID_ARGUMENT",
      "evidenceId must be broker-shaped evd-[0-9a-f]{32}",
      { evidenceId },
    );
  }
  if (!/^[0-9a-f]{64}$/i.test(digest)) {
    throw new CriDomainError(
      "INVALID_ARGUMENT",
      "digest must be 64 hex chars (SHA-256)",
      { digest },
    );
  }
  return createHmac("sha256", token)
    .update(custodyReceiptPayload(evidenceId, digest, issuedAt))
    .digest("hex");
}

export function verifyBrokerCustodyReceipt(
  token: string,
  parts: BrokerCustodyReceiptParts,
): boolean {
  if (!BROKER_EVIDENCE_ID_RE.test(parts.evidenceId)) return false;
  if (!/^[0-9a-f]{64}$/i.test(parts.digest)) return false;
  if (!parts.issuedAt || !parts.receiptMac) return false;
  const expected = issueBrokerCustodyReceipt(
    token,
    parts.evidenceId,
    parts.digest,
    parts.issuedAt,
  );
  try {
    return timingSafeEqual(
      Buffer.from(expected, "hex"),
      Buffer.from(parts.receiptMac.toLowerCase(), "hex"),
    );
  } catch {
    return false;
  }
}

export function extractBrokerEvidenceId(source: {
  provenance?: { notes?: string[] };
}): string | null {
  const notes = source.provenance?.notes ?? [];
  for (const raw of notes) {
    const n = raw.trim();
    if (!BROKER_EVIDENCE_ID_NOTE_RE.test(n)) continue;
    const id = n.slice("brokerEvidenceId=".length);
    if (BROKER_EVIDENCE_ID_RE.test(id)) return id.toLowerCase();
  }
  return null;
}

export function extractBrokerCustodyReceiptParts(source: {
  provenance?: { notes?: string[] };
}): BrokerCustodyReceiptParts | null {
  const notes = source.provenance?.notes ?? [];
  let evidenceId: string | null = null;
  let digest: string | null = null;
  let issuedAt: string | null = null;
  let receiptMac: string | null = null;
  for (const raw of notes) {
    const n = raw.trim();
    if (BROKER_EVIDENCE_ID_NOTE_RE.test(n)) {
      evidenceId = n.slice("brokerEvidenceId=".length).toLowerCase();
    } else if (BROKER_CUSTODY_DIGEST_NOTE_RE.test(n)) {
      digest = n.slice("brokerCustodyDigest=".length).toLowerCase();
    } else if (BROKER_CUSTODY_ISSUED_AT_NOTE_RE.test(n)) {
      issuedAt = n.slice("brokerCustodyIssuedAt=".length);
    } else if (BROKER_CUSTODY_RECEIPT_NOTE_RE.test(n)) {
      receiptMac = n.slice("brokerCustodyReceipt=v1:".length).toLowerCase();
    }
  }
  if (!evidenceId || !digest || !issuedAt || !receiptMac) return null;
  return { evidenceId, digest, issuedAt, receiptMac };
}

/**
 * True only when structured markers include a custody receipt that verifies
 * under the provided broker token. Without a token, returns false (fail-closed).
 */
export function sourceHasLiveBrokerVerifiedCustody(
  source: {
    provenance?: { retrievalMethod?: string; notes?: string[] };
  },
  token: string | undefined,
): boolean {
  if (!token || token.length < 16) return false;
  const method = source.provenance?.retrievalMethod ?? "";
  if (method !== "evidence-broker-custody") return false;
  const notes = source.provenance?.notes ?? [];
  if (!notes.some((n) => BROKER_EVIDENCE_ID_NOTE_RE.test(n.trim()))) return false;
  const parts = extractBrokerCustodyReceiptParts(source);
  if (!parts) return false;
  return verifyBrokerCustodyReceipt(token, parts);
}
