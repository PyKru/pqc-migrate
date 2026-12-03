/**
 * Compatibility re-export (CRI-TRANSFORM-01-B55).
 *
 * SoT moved to `capabilities/assurance/errors.ts`. This path remains for
 * existing importers; do not add new logic here. Error taxonomy only — does
 * not weaken evidence isolation / identity / auth or rewrite verdicts.
 */
export { CvrDomainError } from "../capabilities/assurance/errors";
export type { CvrErrorCode } from "../capabilities/assurance/errors";
