/**
 * Compatibility re-export (CRI-TRANSFORM-01-B23).
 *
 * SoT moved to `capabilities/ri/controlled-pilot-acceptance.ts`. This path
 * remains for existing importers; do not add new logic here.
 */
export type { ControlledPilotAcceptanceEvidence } from "../capabilities/ri/controlled-pilot-acceptance";
export {
  CONTROLLED_PILOT_CAPABILITY_TIP,
  CONTROLLED_PILOT_SCHEMA_VERSION,
  CONTROLLED_PILOT_ENG16_VERDICT,
  CONTROLLED_PILOT_ASSESSMENT_VERDICT,
  CONTROLLED_PILOT_ASSESSMENT_STATUS,
  CONTROLLED_PILOT_ENGINEERING_SLICE,
  CONTROLLED_PILOT_NON_CLAIMS,
  CONTROLLED_PILOT_CONSTRAINTS,
  CONTROLLED_PILOT_PACK_DOCUMENTS,
  CONTROLLED_PILOT_EVIDENCE_PATH,
  buildControlledPilotAcceptanceEvidence,
  controlledPilotAcceptanceDigest,
  readControlledPilotEvidenceFile,
  assertControlledPilotEvidenceConsistent,
} from "../capabilities/ri/controlled-pilot-acceptance";
