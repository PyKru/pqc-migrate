/**
 * Compatibility re-export barrel (CRI-TRANSFORM-01-B71).
 *
 * SoT moved to `capabilities/assurance/evidence-broker/`. This path remains
 * for existing importers; do not add new logic here. Directory extract of the
 * evidence-broker package only — not a mass move; does not weaken evidence
 * isolation / identity / auth, rewrite verdicts, reopen CRI-00 EXTERNAL_HOLD,
 * or invent ACCEPTED_RISK owners.
 */
export {
  signBrokerRequest,
  verifyBrokerRequest,
  EvidenceBrokerClient,
  startEvidenceBroker,
  EvidenceObjectStore,
  sha256Hex,
} from "../../capabilities/assurance/evidence-broker";
export type {
  BrokerConfig,
  BrokerOp,
  BrokerRequest,
  BrokerResponse,
  EvidenceManifest,
  VerifiedSnapshot,
} from "../../capabilities/assurance/evidence-broker";
