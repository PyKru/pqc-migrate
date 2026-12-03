/**
 * Compatibility re-export (CRI-TRANSFORM-01-B34).
 *
 * SoT moved to `capabilities/discovery/prioritize.ts`. This path remains for
 * existing importers; do not add new logic here.
 */
export type { MigrationRecommendation } from "../capabilities/discovery/prioritize";
export { explainMigrationPriority } from "../capabilities/discovery/prioritize";
