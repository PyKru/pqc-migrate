/**
 * Compatibility re-export (CRI-TRANSFORM-01-B46).
 *
 * SoT moved to `capabilities/pqc_migration/planning.ts`. This path remains for
 * existing importers; do not add new logic here. Planning produces MigrationPlan
 * only — never executes wraps or cutover.
 */
export {
  planFromAssessment,
  PURE_PQ_DESTINATION,
  PURE_PQ_CUTOVER_WAVES,
  listClassicalDependencies,
  purePqEndStateSummary,
  buildHistoricalRsaPlaybook,
  BREAK_GLASS_CHECKLIST,
  HISTORICAL_HONESTY,
} from "../../capabilities/pqc_migration/planning";
export type {
  MigrationPlan,
  PlanOptions,
  PurePqDestinationProfile,
  CutoverWave,
  ClassicalDependencySummary,
  HistoricalRsaPlaybook,
  ClassifiedRsaFinding,
  BreakGlassChecklistItem,
} from "../../capabilities/pqc_migration/planning";
