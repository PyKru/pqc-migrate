/**
 * Compatibility re-export (CRI-TRANSFORM-01-B61).
 *
 * SoT moved to `capabilities/assurance/invariants.ts`. This path remains for
 * existing importers; do not add new logic here. Aggregate invariant checks
 * only — does not weaken evidence isolation / identity / auth or rewrite
 * verdicts.
 */
export {
  assertNoSupersessionCycles,
  assertStatePrerequisites,
  assertAggregateInvariants,
} from "../capabilities/assurance/invariants";
