/**
 * Compatibility re-export (CRI-TRANSFORM-01-B49).
 *
 * SoT moved to `capabilities/pqc_migration/rollback.ts`. This path remains
 * for existing importers; do not add new logic here. Guidance ≠ automatic
 * restore; restore ≠ production cutover; destructive deletion never automatic.
 */
export {
  rollbackGuidance,
  createMigrationCheckpoint,
  restoreFromCheckpoint,
} from "../../capabilities/pqc_migration/rollback";
export type {
  MigrationCheckpoint,
  RollbackRestoreResult,
} from "../../capabilities/pqc_migration/rollback";
