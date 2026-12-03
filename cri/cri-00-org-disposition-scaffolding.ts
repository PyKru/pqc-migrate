/**
 * Compatibility re-export (CRI-TRANSFORM-01-B29).
 *
 * SoT moved to `capabilities/ri/cri-00-org-disposition-scaffolding.ts`. This
 * path remains for existing importers; do not add new logic here.
 */
export type {
  Cri00OrgAuthorityFillBucket,
  Cri00OrgDispositionScaffoldingEvidence,
} from "../capabilities/ri/cri-00-org-disposition-scaffolding";
export {
  CRI_00_ORG_DISP_ENGINEERING_SLICE,
  CRI_00_ORG_DISPOSITION_SCAFFOLDING_STATUS,
  CRI_00_HANDOFF_LIFECYCLE_HIGHEST_EVIDENCED,
  CRI_00_HANDOFF_SUBMISSION_STATUS,
  CRI_00_ORG_AUTHORITY_DECISION_FILL_FIELDS,
  CRI_00_ORG_AUTHORITY_OWNER_FILL_FIELDS,
  CRI_00_ORG_AUTHORITY_ACK_FILL_FIELDS,
  CRI_00_ORG_AUTHORITY_TRANSMISSION_FILL_FIELDS,
  CRI_00_VERIFIED_HANDOFF,
  buildCri00OrgAuthorityMustFill,
  CRI_00_ORG_DISP_NON_CLAIMS,
  CRI_00_ORG_DISP_PACK_DOCUMENTS,
  CRI_00_ORG_DISP_EVIDENCE_PATH,
  buildCri00OrgDispositionScaffoldingEvidence,
  cri00OrgDispositionScaffoldingDigest,
  readCri00OrgDispositionScaffoldingEvidenceFile,
  assertCri00OrgDispositionScaffoldingEvidenceConsistent,
} from "../capabilities/ri/cri-00-org-disposition-scaffolding";
