/**
 * Compatibility re-export (CRI-TRANSFORM-01-B66).
 *
 * SoT moved to `capabilities/assurance/phase-3-authorization.ts`. This path
 * remains for existing importers; do not add new logic here. Leaf move of
 * existing authorization evidence helpers only — does not expand Phase 3
 * product scope beyond existing code, reopen CRI-00 EXTERNAL_HOLD, invent
 * ACCEPTED_RISK owners, weaken evidence isolation / identity / auth, or
 * rewrite verdicts.
 */
export type { Phase3AuthorizationEvidence } from "../capabilities/assurance/phase-3-authorization";
export {
  PHASE3_PRODUCT_ENGINEERING_SLICE,
  PHASE3_AUTHORIZATION_STATUS,
  PHASE3_IMPLEMENTATION_STATUS,
  PHASE3_AUTHORIZED_TRUST_CLASS,
  PHASE3_ORG_AUTHORITATIVE_CONFIRMED_STATE,
  PHASE3_CRI00_DISPOSITION,
  PHASE3_CRI00_TRACKING,
  PHASE3_ACCEPTED_RISK_COUNT,
  PHASE3_OWNER_STATE,
  PHASE3_CRI01_INTEGRITY_TRUSTED_READINESS,
  PHASE3_GRANT_SOURCE,
  PHASE3_GRANT_RECORDED_AT,
  PHASE3_CONTROLS_FILE,
  PHASE3_EXECUTION_TREES_REQUIRED,
  PHASE3_AUTH_PACK_DOCUMENTS,
  PHASE3_AUTH_EVIDENCE_PATH,
  PHASE3_AUTH_NON_CLAIMS,
  PHASE3_AUTH_REJECTED_INFERENCES,
  buildPhase3AuthorizationEvidence,
  phase3AuthorizationDigest,
  readPhase3AuthorizationEvidenceFile,
  assertPhase3AuthorizationEvidenceConsistent,
  assertPhase3ExecutionTreesPresent,
  assertPhase3ApprovalChecked,
} from "../capabilities/assurance/phase-3-authorization";
