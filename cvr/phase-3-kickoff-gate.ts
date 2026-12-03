/**
 * Compatibility re-export (CRI-TRANSFORM-01-B64).
 *
 * SoT moved to `capabilities/assurance/phase-3-kickoff-gate.ts`. This path
 * remains for existing importers; do not add new logic here. Kickoff readiness
 * / gate-pack honesty only — does not authorize Phase 3 product
 * implementation, reopen holds, weaken evidence isolation / identity / auth,
 * rewrite verdicts, or emit `PHASE_3_AUTHORIZED`.
 */
export type { Phase3KickoffGateEvidence } from "../capabilities/assurance/phase-3-kickoff-gate";
export {
  PHASE3_KICKOFF_ENGINEERING_SLICE,
  PHASE3_KICKOFF_READINESS_STATUS,
  PHASE3_IMPLEMENTATION_STATE,
  CRI01_PHASE3_READINESS_STATE,
  PHASE3_KICKOFF_ENFORCEMENT_ACTION,
  PHASE3_KICKOFF_PRODUCT_BASELINE,
  PHASE3_KICKOFF_SCHEMA_VERSION,
  PHASE3_KICKOFF_CRI00_DISPOSITION,
  PHASE3_KICKOFF_ACCEPTED_RISK_COUNT,
  PHASE3_KICKOFF_OWNER_STATE,
  PHASE3_AUTHORIZED_FORBIDDEN,
  PHASE3_KICKOFF_REJECTED_INFERENCES,
  PHASE3_KICKOFF_NON_CLAIMS,
  PHASE3_PROPOSED_CAPABILITIES,
  PHASE3_EXPLICITLY_EXCLUDED,
  PHASE3_KICKOFF_PACK_DOCUMENTS,
  PHASE3_KICKOFF_EVIDENCE_PATH,
  PHASE3_KICKOFF_CONTROLS_FILE,
  PHASE3_EXECUTION_TREES,
  buildPhase3KickoffGateEvidence,
  phase3KickoffGateDigest,
  readPhase3KickoffEvidenceFile,
  assertPhase3KickoffEvidenceConsistent,
  assertPhase3ExecutionTreesAbsent,
  parsePhase3ApprovalCheckbox,
} from "../capabilities/assurance/phase-3-kickoff-gate";
