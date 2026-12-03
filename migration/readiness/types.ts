/**
 * Compatibility re-export (CRI-TRANSFORM-01-B53).
 *
 * SoT moved to `capabilities/pqc_migration/readiness-types.ts`. This path
 * remains for existing importers; do not add new logic here. Type shapes for
 * readiness demo evidence only — not production readiness / fleet orchestration.
 */
export type {
  ReadinessArea,
  StepStatus,
  ReadinessStepResult,
  MigrationArchitectureLayer,
  ReadinessAssuranceBinding,
  MigrationReadinessReport,
} from "../../capabilities/pqc_migration/readiness-types";
