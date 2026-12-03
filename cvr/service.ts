/**
 * Compatibility re-export (CRI-TRANSFORM-01-B63).
 *
 * SoT moved to `capabilities/assurance/service.ts`. This path remains for
 * existing importers; do not add new logic here. Durable domain lifecycle
 * only — does not weaken evidence isolation / identity / auth or rewrite
 * verdicts.
 */
export type { CreateCaseInput, IngestDisclosureInput } from "../capabilities/assurance/service";
export { CvrCaseService, rejectCrossCaseAttach } from "../capabilities/assurance/service";
