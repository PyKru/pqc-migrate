/**
 * Compatibility re-export (CRI-TRANSFORM-01-B35).
 *
 * SoT moved to `capabilities/discovery/classify.ts`. This path remains for
 * existing importers; do not add new logic here.
 */
export {
  familyOf,
  classifyQuantum,
  applyClassification,
} from "../capabilities/discovery/classify";
