/**
 * Compatibility re-export (CRI-TRANSFORM-01-B62).
 *
 * SoT moved to `capabilities/assurance/store.ts`. This path remains for
 * existing importers; do not add new logic here. Durable case persistence /
 * lock / invariant enforcement only — does not weaken evidence isolation /
 * identity / auth or rewrite verdicts.
 */
export type { CvrStoreManifest, PersistedCaseEnvelope } from "../capabilities/assurance/store";
export { CvrCaseStore } from "../capabilities/assurance/store";
