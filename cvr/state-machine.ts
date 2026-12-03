/**
 * Compatibility re-export (CRI-TRANSFORM-01-B57).
 *
 * SoT moved to `capabilities/assurance/state-machine.ts`. This path remains
 * for existing importers; do not add new logic here. Transition guards only —
 * does not weaken evidence isolation / identity / auth or rewrite verdicts.
 */
export {
  CVR_CASE_STATES,
  canTransition,
  assertTransition,
  allowedTransitions,
  resolutionRequiresValidation,
} from "../capabilities/assurance/state-machine";
