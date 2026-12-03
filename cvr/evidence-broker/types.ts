/**
 * Compatibility re-export (CRI-TRANSFORM-01-B71).
 *
 * SoT moved to `capabilities/assurance/evidence-broker/types.ts`.
 * This path remains for existing importers; do not add new logic here.
 */
export type {
  BrokerOp,
  BrokerPeer,
  StageEvidenceRequest,
  CommitEvidenceRequest,
  InspectEvidenceRequest,
  OpenVerifiedSnapshotRequest,
  GetEvidenceManifestRequest,
  VerifyEvidenceRequest,
  BrokerRequest,
  EvidenceManifest,
  VerifiedSnapshot,
  BrokerSuccess,
  BrokerFailure,
  BrokerResponse,
  BrokerConfig,
} from "../../capabilities/assurance/evidence-broker/types";
