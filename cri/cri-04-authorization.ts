/**
 * Compatibility re-export (CRI-TRANSFORM-01-B26).
 *
 * SoT moved to `capabilities/ri/cri-04-authorization.ts`. This path remains
 * for existing importers; do not add new logic here.
 */
export type { Cri04AuthorizationEvidence } from "../capabilities/ri/cri-04-authorization";
export {
  CRI04_ENGINEERING_SLICE,
  CRI04_AUTHORIZATION_STATUS,
  CRI04_IMPLEMENTATION_STATUS,
  CRI04_CAPABILITY,
  CRI04_GRANT_SOURCE,
  CRI04_GRANT_RECORDED_AT,
  CRI04_SCHEMA_VERSION,
  CRI04_A1_CUSTODY_STATUS,
  CRI04_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
  CRI04_CRI00_DISPOSITION,
  CRI04_CRI00_TRACKING,
  CRI04_OWNER_STATE,
  CRI04_ACCEPTED_RISK_COUNT,
  CRI04_CONTROLS_FILE,
  CRI04_EVIDENCE_PATH,
  CRI04_PACK_DOCUMENTS,
  CRI04_EXECUTION_TREES,
  CRI04_AUTHORIZED_CAPABILITIES,
  CRI04_EXPLICITLY_EXCLUDED,
  CRI04_NON_CLAIMS,
  CRI04_REJECTED_INFERENCES,
  buildCri04AuthorizationEvidence,
  cri04AuthorizationDigest,
  readCri04AuthorizationEvidenceFile,
  assertCri04AuthorizationEvidenceConsistent,
  assertCri04ExecutionTreesPresent,
} from "../capabilities/ri/cri-04-authorization";
