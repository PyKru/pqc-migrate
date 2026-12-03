/**
 * Evidence Storage Broker — IPC types.
 * Broker owns protected evidence; app never gets generic writeFile.
 *
 * SoT after CRI-TRANSFORM-01-B71 directory extract (TX-P6-ASR multi-file).
 * Extracted from `cvr/evidence-broker/types.ts` (compat re-export retained).
 * Does not weaken evidence isolation / identity / auth or rewrite verdicts.
 */
export type BrokerOp =
  | "stageEvidence"
  | "commitEvidence"
  | "inspectEvidence"
  | "openVerifiedSnapshot"
  | "getEvidenceManifest"
  | "verifyEvidence";

export interface BrokerPeer {
  uid: number;
  gid: number;
  pid: number;
}

export interface StageEvidenceRequest {
  op: "stageEvidence";
  requestId: string;
  /** Absolute path in app-controlled staging (broker will copy, not trust path long-term). */
  stagingPath: string;
  contentType?: string;
  maxBytes?: number;
}

export interface CommitEvidenceRequest {
  op: "commitEvidence";
  requestId: string;
  stagingId: string;
  expectedDigest?: string;
}

export interface InspectEvidenceRequest {
  op: "inspectEvidence";
  requestId: string;
  evidenceId: string;
}

export interface OpenVerifiedSnapshotRequest {
  op: "openVerifiedSnapshot";
  requestId: string;
  evidenceId: string;
  /** Max bytes to return inline; larger objects use snapshotPath under broker control. */
  maxInlineBytes?: number;
}

export interface GetEvidenceManifestRequest {
  op: "getEvidenceManifest";
  requestId: string;
  evidenceId: string;
}

export interface VerifyEvidenceRequest {
  op: "verifyEvidence";
  requestId: string;
  evidenceId: string;
  expectedDigest: string;
}

export type BrokerRequest =
  | StageEvidenceRequest
  | CommitEvidenceRequest
  | InspectEvidenceRequest
  | OpenVerifiedSnapshotRequest
  | GetEvidenceManifestRequest
  | VerifyEvidenceRequest;

export interface EvidenceManifest {
  schemaVersion: 1;
  evidenceId: string;
  digestAlgorithm: "SHA-256";
  digest: string;
  byteLength: number;
  contentType?: string;
  committedAt: string;
  objectPath: string;
  immutable: true;
}

export interface VerifiedSnapshot {
  evidenceId: string;
  digest: string;
  byteLength: number;
  /** Exact verified bytes when returned inline (Option A). */
  bytesBase64?: string;
  /** Broker-owned read-only snapshot path when not inline. */
  snapshotPath?: string;
  immutable: true;
}

export interface BrokerSuccess<T> {
  ok: true;
  requestId: string;
  result: T;
}

export interface BrokerFailure {
  ok: false;
  requestId: string;
  code:
    | "UNAUTHORIZED"
    | "INVALID_ARGUMENT"
    | "NOT_FOUND"
    | "INTEGRITY"
    | "FORBIDDEN_PATH"
    | "TOO_LARGE"
    | "COLLISION"
    | "INTERNAL";
  message: string;
}

export type BrokerResponse<T = unknown> = BrokerSuccess<T> | BrokerFailure;

export interface BrokerConfig {
  rootDir: string;
  socketPath: string;
  /** Shared deployment secret for IPC MAC (not a user identity claim). */
  brokerToken: string;
  /** UIDs allowed when peer cred available (optional hardening). */
  allowedClientUids?: number[];
  /** Broker must run as this UID in production mode. */
  requiredBrokerUid?: number;
  maxStageBytes: number;
  mode: "production" | "dev";
}
