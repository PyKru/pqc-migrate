/**
 * Compatibility re-export (CRI-TRANSFORM-01-B27).
 *
 * SoT moved to `capabilities/ri/cri-05-authorization.ts`. This path remains
 * for existing importers; do not add new logic here.
 */
export type { Cri05AuthorizationEvidence } from "../capabilities/ri/cri-05-authorization";
export {
  CRI05_ENGINEERING_SLICE,
  CRI05_AUTHORIZATION_STATUS,
  CRI05_IMPLEMENTATION_STATUS,
  CRI05_CAPABILITY,
  CRI05_GRANT_SOURCE,
  CRI05_GRANT_RECORDED_AT,
  CRI05_SCHEMA_VERSION,
  CRI05_A1_CUSTODY_STATUS,
  CRI05_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
  CRI05_CRI00_DISPOSITION,
  CRI05_CRI00_TRACKING,
  CRI05_OWNER_STATE,
  CRI05_ACCEPTED_RISK_COUNT,
  CRI05_CONTROLS_FILE,
  CRI05_EVIDENCE_PATH,
  CRI05_PACK_DOCUMENTS,
  CRI05_EXECUTION_TREES,
  CRI05_AUTHORIZED_CAPABILITIES,
  CRI05_EXPLICITLY_EXCLUDED,
  CRI05_NON_CLAIMS,
  CRI05_REJECTED_INFERENCES,
  buildCri05AuthorizationEvidence,
  cri05AuthorizationDigest,
  readCri05AuthorizationEvidenceFile,
  assertCri05AuthorizationEvidenceConsistent,
  assertCri05ExecutionTreesPresent,
} from "../capabilities/ri/cri-05-authorization";
