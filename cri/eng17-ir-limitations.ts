/**
 * Compatibility re-export (CRI-TRANSFORM-01-B24).
 *
 * SoT moved to `capabilities/ri/eng17-ir-limitations.ts`. This path remains
 * for existing importers; do not add new logic here.
 */
export type {
  Eng17IrLimitationId,
  Eng17IrLimitationsEvidence,
} from "../capabilities/ri/eng17-ir-limitations";
export {
  ENG17_IR_LIMITATIONS_SLICE,
  ENG17_IR_LIMITATIONS_HONESTY_STATUS,
  ENG17_IR_LIMITATIONS_RETENTION_STATUS,
  ENG17_IR_LIMITATION_IDS,
  ENG17_IR_LIMITATION_POSTURE,
  ENG17_RETAINED_ENG16_LOW_RESIDUALS,
  ENG17_IR_SPONSOR_CHECKLIST_ITEMS,
  ENG17_IR_CHECKBOX_UNCHECKED,
  ENG17_IR_STRING_LOCK_CLASS,
  ENG17_IR_NON_CLAIMS,
  ENG17_IR_PACK_DOCUMENTS,
  ENG17_IR_EVIDENCE_PATH,
  ENG17_IR_PINNED_ASSESSMENT,
  buildEng17IrLimitationsEvidence,
  eng17IrLimitationsDigest,
  readEng17IrLimitationsEvidenceFile,
  assertEng17IrLimitationsEvidenceConsistent,
} from "../capabilities/ri/eng17-ir-limitations";
