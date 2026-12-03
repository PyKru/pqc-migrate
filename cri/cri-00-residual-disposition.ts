/**
 * Compatibility re-export (CRI-TRANSFORM-01-B28).
 *
 * SoT moved to `capabilities/ri/cri-00-residual-disposition.ts`. This path
 * remains for existing importers; do not add new logic here.
 */
export type {
  Cri00FindingId,
  Cri00ResidualDispositionEvidence,
} from "../capabilities/ri/cri-00-residual-disposition";
export {
  CRI_00_INDEPENDENT_REVIEW_TIP,
  CRI_00_INDEPENDENT_VERDICT,
  CRI_00_RESIDUAL_DISPOSITION_STATUS,
  CRI_00_ENGINEERING_DISPOSITION_STATUS,
  CRI_00_TRACKING_STATUS,
  CRI_00_ENGINEERING_SLICE,
  CRI_00_FINDING_IDS,
  CRI_00_FINDING_ENGINEERING_POSTURE,
  CRI_00_INTERIM_RESTRICTIONS,
  CRI_00_NON_CLAIMS,
  CRI_00_PACK_DOCUMENTS,
  CRI_00_EVIDENCE_PATH,
  buildCri00ResidualDispositionEvidence,
  cri00ResidualDispositionDigest,
  readCri00DispositionEvidenceFile,
  assertCri00DispositionEvidenceConsistent,
} from "../capabilities/ri/cri-00-residual-disposition";
