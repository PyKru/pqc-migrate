/**
 * N-CRCR7-A1-CUSTODY — live broker verification design (advance, not complete).
 *
 * Closes the IR-INT-01 elevation path that previously accepted in-process
 * well-formed structured markers without talking to a live evidence broker.
 * INTEGRITY_VERIFIED now requires a MAC custody receipt issued after a live
 * broker verify round-trip (or explicit lab override).
 *
 * Honest residuals retained — this is **not** A1 cryptographic custody complete:
 * - Possession of CVR_BROKER_TOKEN can forge receipts offline
 * - Same-UID / non-isolated broker deployments remain in the TCB
 * - Production OS ACL / separate broker UID not verified here
 * - Organizational A1–A5 owners still OWNER_UNKNOWN
 */
import { createHash } from "node:crypto";
import { EvidenceBrokerClient } from "../cvr/evidence-broker/client";
import type { EvidenceManifest } from "../cvr/evidence-broker/types";
import {
  issueBrokerCustodyReceipt,
  sourceHasLiveBrokerVerifiedCustody,
} from "./broker-custody-receipt";
import { CriDomainError } from "./errors";
import {
  BROKER_EVIDENCE_ID_RE,
  elevateSourceTrust,
} from "./lifecycle";
import type { CriResearchStore } from "./store";

export {
  BROKER_CUSTODY_DIGEST_NOTE_RE,
  BROKER_CUSTODY_ISSUED_AT_NOTE_RE,
  BROKER_CUSTODY_RECEIPT_NOTE_RE,
  extractBrokerCustodyReceiptParts,
  extractBrokerEvidenceId,
  issueBrokerCustodyReceipt,
  sourceHasLiveBrokerVerifiedCustody,
  verifyBrokerCustodyReceipt,
  type BrokerCustodyReceiptParts,
} from "./broker-custody-receipt";

export const N_CRCR7_A1_CUSTODY_SLICE = "N-CRCR7-A1-CUSTODY" as const;

/** Advance shipped; cryptographic custody A1 is explicitly not complete. */
export const N_CRCR7_A1_CUSTODY_STATUS =
  "N_CRCR7_A1_LIVE_BROKER_VERIFY_ADVANCED_NOT_COMPLETE" as const;

export const N_CRCR7_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE = false as const;

export const N_CRCR7_A1_CUSTODY_RECEIPT_VERSION = "v1" as const;

export const N_CRCR7_A1_CUSTODY_EVIDENCE_PATH =
  "docs/evidence/cri/n-crcr7-a1-custody.json" as const;

export const N_CRCR7_A1_CUSTODY_NON_CLAIMS = [
  "not_a1_cryptographic_custody_complete",
  "not_production_verified",
  "not_org_disposition_complete",
  "not_accepted_risk",
  "not_owners_verified",
  "not_token_possession_eliminated",
  "not_os_uid_isolation_proven_here",
  "not_self_approved",
] as const;

export interface LiveBrokerConnection {
  socketPath: string;
  token: string;
}

export interface LiveBrokerVerifyResult {
  evidenceId: string;
  digest: string;
  byteLength: number;
  issuedAt: string;
  receiptMac: string;
  manifest: EvidenceManifest;
  liveRoundTrip: true;
}

function resolveBrokerConnection(
  options?: Partial<LiveBrokerConnection>,
): LiveBrokerConnection {
  const socketPath =
    options?.socketPath ?? process.env.CVR_EVIDENCE_BROKER_SOCK;
  const token = options?.token ?? process.env.CVR_BROKER_TOKEN;
  if (!socketPath || !token || token.length < 16) {
    throw new CriDomainError(
      "INGEST_REJECTED",
      "live broker verify requires CVR_EVIDENCE_BROKER_SOCK and CVR_BROKER_TOKEN (≥16 chars)",
      { hasSock: Boolean(socketPath), hasToken: Boolean(token) },
    );
  }
  return { socketPath, token };
}

/**
 * Live round-trip: get manifest + verifyEvidence against the running broker,
 * then issue a custody receipt MAC under the deployment token.
 */
export async function verifyLiveBrokerCustody(
  evidenceId: string,
  options?: Partial<LiveBrokerConnection> & { expectedDigest?: string },
): Promise<LiveBrokerVerifyResult> {
  if (!BROKER_EVIDENCE_ID_RE.test(evidenceId)) {
    throw new CriDomainError(
      "INVALID_ARGUMENT",
      "evidenceId must be broker-shaped evd-[0-9a-f]{32}",
      { evidenceId },
    );
  }
  const conn = resolveBrokerConnection(options);
  const client = new EvidenceBrokerClient(conn.socketPath, conn.token);
  let manifest: EvidenceManifest;
  try {
    manifest = await client.getEvidenceManifest(evidenceId);
  } catch (err) {
    throw new CriDomainError(
      "INTEGRITY_FAILED",
      `live broker manifest lookup failed: ${(err as Error).message}`,
      { evidenceId, code: (err as { code?: string }).code },
    );
  }
  const expected = options?.expectedDigest ?? manifest.digest;
  try {
    await client.verifyEvidence(evidenceId, expected);
  } catch (err) {
    throw new CriDomainError(
      "INTEGRITY_FAILED",
      `live broker verifyEvidence failed: ${(err as Error).message}`,
      { evidenceId, code: (err as { code?: string }).code },
    );
  }
  const issuedAt = new Date().toISOString();
  const receiptMac = issueBrokerCustodyReceipt(
    conn.token,
    evidenceId,
    manifest.digest,
    issuedAt,
  );
  return {
    evidenceId: manifest.evidenceId.toLowerCase(),
    digest: manifest.digest.toLowerCase(),
    byteLength: manifest.byteLength,
    issuedAt,
    receiptMac,
    manifest,
    liveRoundTrip: true,
  };
}

/**
 * Attach live-broker-verified custody provenance (N-CRCR7-A1 advance).
 * Unlike lab attachBrokerCustodyProvenanceMarkers, this requires a
 * successful live broker verify before writing receipt notes.
 */
export async function attachLiveBrokerVerifiedCustody(
  store: CriResearchStore,
  input: {
    sourceId: string;
    evidenceId: string;
    expectedDigest?: string;
    socketPath?: string;
    token?: string;
  },
): Promise<LiveBrokerVerifyResult> {
  const source = store.get().sources[input.sourceId];
  if (!source) {
    throw new CriDomainError("NOT_FOUND", `source ${input.sourceId}`);
  }
  const verified = await verifyLiveBrokerCustody(input.evidenceId, {
    socketPath: input.socketPath,
    token: input.token,
    expectedDigest: input.expectedDigest,
  });
  const noteId = `brokerEvidenceId=${verified.evidenceId}`;
  const noteDigest = `brokerCustodyDigest=${verified.digest}`;
  const noteIssued = `brokerCustodyIssuedAt=${verified.issuedAt}`;
  const noteReceipt = `brokerCustodyReceipt=v1:${verified.receiptMac}`;
  store.mutate((s) => {
    const cur = s.sources[input.sourceId];
    const notes = [...(cur.provenance.notes ?? [])].filter(
      (n) =>
        !/^brokerEvidenceId=/i.test(n) &&
        !/^brokerCustodyDigest=/i.test(n) &&
        !/^brokerCustodyIssuedAt=/i.test(n) &&
        !/^brokerCustodyReceipt=/i.test(n),
    );
    notes.push(noteId, noteDigest, noteIssued, noteReceipt);
    cur.provenance = {
      ...cur.provenance,
      retrievalMethod: "evidence-broker-custody",
      notes,
    };
  });
  return verified;
}

/**
 * Elevate to INTEGRITY_VERIFIED only after a live broker verify + receipt attach.
 * Lab marker-only attach is insufficient (N-CRCR7-A1).
 */
export async function elevateSourceTrustWithLiveBrokerVerify(
  store: CriResearchStore,
  input: {
    sourceId: string;
    evidenceId: string;
    rationale: string;
    acknowledgment: "EXPLICIT_TRUST_ELEVATION_NOT_AUTOMATIC_FROM_INGEST";
    expectedDigest?: string;
    socketPath?: string;
    token?: string;
  },
): Promise<LiveBrokerVerifyResult> {
  const verified = await attachLiveBrokerVerifiedCustody(store, {
    sourceId: input.sourceId,
    evidenceId: input.evidenceId,
    expectedDigest: input.expectedDigest,
    socketPath: input.socketPath,
    token: input.token,
  });
  const conn = resolveBrokerConnection({
    socketPath: input.socketPath,
    token: input.token,
  });
  if (
    !sourceHasLiveBrokerVerifiedCustody(
      store.get().sources[input.sourceId]!,
      conn.token,
    )
  ) {
    throw new CriDomainError(
      "PROMOTION_REFUSED",
      "live broker receipt did not verify after attach (N-CRCR7-A1)",
      { sourceId: input.sourceId },
    );
  }
  elevateSourceTrust(store, {
    sourceId: input.sourceId,
    trustClass: "INTEGRITY_VERIFIED",
    rationale: input.rationale,
    acknowledgment: input.acknowledgment,
  });
  return verified;
}

export interface NCrcr7A1CustodyEvidence {
  engineeringSlice: typeof N_CRCR7_A1_CUSTODY_SLICE;
  status: typeof N_CRCR7_A1_CUSTODY_STATUS;
  cryptographicCustodyComplete: typeof N_CRCR7_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE;
  receiptVersion: typeof N_CRCR7_A1_CUSTODY_RECEIPT_VERSION;
  nonClaims: typeof N_CRCR7_A1_CUSTODY_NON_CLAIMS;
  evidencePath: typeof N_CRCR7_A1_CUSTODY_EVIDENCE_PATH;
  residuals: readonly string[];
  selfCheck: "NOT_APPROVED";
}

export function buildNCrcr7A1CustodyEvidence(): NCrcr7A1CustodyEvidence {
  return {
    engineeringSlice: N_CRCR7_A1_CUSTODY_SLICE,
    status: N_CRCR7_A1_CUSTODY_STATUS,
    cryptographicCustodyComplete: N_CRCR7_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
    receiptVersion: N_CRCR7_A1_CUSTODY_RECEIPT_VERSION,
    nonClaims: N_CRCR7_A1_CUSTODY_NON_CLAIMS,
    evidencePath: N_CRCR7_A1_CUSTODY_EVIDENCE_PATH,
    residuals: [
      "broker_token_possession_can_forge_receipts_offline",
      "same_uid_broker_deployments_remain_in_tcb",
      "production_os_acl_uid_isolation_not_verified_here",
      "organizational_a1_a5_owners_still_unknown",
    ],
    selfCheck: "NOT_APPROVED",
  };
}

export function nCrcr7A1CustodyDigest(
  evidence: NCrcr7A1CustodyEvidence = buildNCrcr7A1CustodyEvidence(),
): string {
  const canonical = JSON.stringify({
    engineeringSlice: evidence.engineeringSlice,
    status: evidence.status,
    cryptographicCustodyComplete: evidence.cryptographicCustodyComplete,
    receiptVersion: evidence.receiptVersion,
    nonClaims: evidence.nonClaims,
    evidencePath: evidence.evidencePath,
    residuals: evidence.residuals,
    selfCheck: evidence.selfCheck,
  });
  return createHash("sha256").update(canonical).digest("hex");
}
