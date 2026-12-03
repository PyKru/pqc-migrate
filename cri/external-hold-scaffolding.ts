/**
 * Compatibility re-export (CRI-TRANSFORM-01-B31).
 *
 * SoT moved to `capabilities/ri/external-hold-scaffolding.ts`. This path
 * remains for existing importers; do not add new logic here.
 */
export type {
  ExternalHoldClass,
  ExternalHoldResidual,
  ExternalHoldScaffoldingEvidence,
} from "../capabilities/ri/external-hold-scaffolding";
export {
  EXTERNAL_HOLD_ENGINEERING_SLICE,
  EXTERNAL_HOLD_SCAFFOLDING_STATUS,
  EXTERNAL_HOLD_SELF_CHECK,
  EXTERNAL_HOLD_BACKLOG_REF,
  EXTERNAL_HOLD_EVIDENCE_PATH,
  EXTERNAL_HOLD_PACK_DOCUMENTS,
  EXTERNAL_HOLD_RESIDUALS,
  EXTERNAL_HOLD_NON_CLAIMS,
  EXTERNAL_HOLD_FORBIDDEN_CLAIM_TOKENS,
  buildExternalHoldScaffoldingEvidence,
  externalHoldScaffoldingDigest,
  readExternalHoldScaffoldingEvidenceFile,
  assertExternalHoldPackDocumentsPresent,
  assertExternalHoldScaffoldingEvidenceConsistent,
} from "../capabilities/ri/external-hold-scaffolding";
