/**
 * Compatibility re-export (CRI-TRANSFORM-01-B33).
 *
 * SoT moved to `capabilities/discovery/confidence.ts`. This path remains for
 * existing importers; do not add new logic here.
 */
export type {
  ConfidenceBand,
  CalibratedConfidence,
  ConfidenceCalibrationInput,
} from "../capabilities/discovery/confidence";
export {
  calibrateConfidence,
  confidenceNotes,
} from "../capabilities/discovery/confidence";
