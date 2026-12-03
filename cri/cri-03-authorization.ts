/**
 * Compatibility re-export (CRI-TRANSFORM-01-B25).
 *
 * SoT moved to `capabilities/ri/cri-03-authorization.ts`. This path remains
 * for existing importers; do not add new logic here.
 */
export type { Cri03AuthorizationEvidence } from "../capabilities/ri/cri-03-authorization";
export {
  CRI03_ENGINEERING_SLICE,
  CRI03_AUTHORIZATION_STATUS,
  CRI03_IMPLEMENTATION_STATUS,
  CRI03_CAPABILITY,
  CRI03_GRANT_SOURCE,
  CRI03_GRANT_RECORDED_AT,
  CRI03_SCHEMA_VERSION,
  CRI03_A1_CUSTODY_STATUS,
  CRI03_A1_CRYPTOGRAPHIC_CUSTODY_COMPLETE,
  CRI03_CRI00_DISPOSITION,
  CRI03_CRI00_TRACKING,
  CRI03_OWNER_STATE,
  CRI03_ACCEPTED_RISK_COUNT,
  CRI03_CONTROLS_FILE,
  CRI03_EVIDENCE_PATH,
  CRI03_PACK_DOCUMENTS,
  CRI03_EXECUTION_TREES,
  CRI03_AUTHORIZED_CAPABILITIES,
  CRI03_EXPLICITLY_EXCLUDED,
  CRI03_NON_CLAIMS,
  CRI03_REJECTED_INFERENCES,
  buildCri03AuthorizationEvidence,
  cri03AuthorizationDigest,
  readCri03AuthorizationEvidenceFile,
  assertCri03AuthorizationEvidenceConsistent,
  assertCri03ExecutionTreesPresent,
} from "../capabilities/ri/cri-03-authorization";
