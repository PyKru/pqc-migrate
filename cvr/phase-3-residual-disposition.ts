/**
 * Compatibility re-export (CRI-TRANSFORM-01-B65).
 *
 * SoT moved to `capabilities/assurance/phase-3-residual-disposition.ts`. This
 * path remains for existing importers; do not add new logic here. Residual
 * honesty / retention lock only — does not authorize Phase 3 product work,
 * reopen holds, weaken evidence isolation / identity / auth, rewrite verdicts,
 * or emit `PHASE_3_AUTHORIZED`.
 */
export type {
  Phase3ResidualId,
  Phase3ResidualDispositionEvidence,
} from "../capabilities/assurance/phase-3-residual-disposition";
export {
  PHASE3_RESIDUAL_DISPOSITION_SLICE,
  PHASE3_RESIDUAL_DISPOSITION_HONESTY_STATUS,
  PHASE3_RESIDUAL_DISPOSITION_RETENTION_STATUS,
  PHASE3_RESIDUAL_IDS,
  PHASE3_RESIDUAL_POSTURE,
  PHASE3_RESIDUAL_PINNED_KICKOFF,
  PHASE3_BOUNDARY_PROPOSAL_STATUS,
  PHASE3_RESIDUAL_NON_CLAIMS,
  PHASE3_RESIDUAL_PACK_DOCUMENTS,
  PHASE3_RESIDUAL_EVIDENCE_PATH,
  buildPhase3ResidualDispositionEvidence,
  phase3ResidualDispositionDigest,
  readPhase3ResidualDispositionEvidenceFile,
  assertPhase3ResidualDispositionEvidenceConsistent,
} from "../capabilities/assurance/phase-3-residual-disposition";
