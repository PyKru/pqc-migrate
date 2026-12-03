/**
 * Compatibility re-export (CRI-TRANSFORM-01-B45).
 *
 * SoT moved to `capabilities/pqc_migration/historical-playbook.ts`. This path
 * remains for existing importers; do not add new logic here. Historical
 * playbook / break-glass guidance only — does not un-leak past harvests.
 */
export {
  BREAK_GLASS_CHECKLIST,
  HISTORICAL_HONESTY,
  classifyDiscoveryRsaFindings,
  buildHistoricalRsaPlaybook,
} from "../../capabilities/pqc_migration/historical-playbook";
export type {
  ClassifiedRsaFinding,
  BreakGlassChecklistItem,
  HistoricalRsaPlaybook,
} from "../../capabilities/pqc_migration/historical-playbook";
