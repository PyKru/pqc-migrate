/**
 * Compatibility re-export (CRI-TRANSFORM-01-B52).
 *
 * SoT moved to `capabilities/pqc_migration/targets.ts`. This path remains
 * for existing importers; do not add new logic here. Target plans only —
 * hybrid transition-only; never auto-replace production certificates;
 * planning ≠ execution ≠ cutover.
 */
export {
  planTargetMigration,
  migrationStatusFromOrchestrator,
} from "../../capabilities/pqc_migration/targets";
export type {
  MigrationTargetKind,
  TargetMigrationPlan,
  MigrationStatusView,
} from "../../capabilities/pqc_migration/targets";
