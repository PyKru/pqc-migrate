/**
 * Platform façade for shared migration-phase labels (CRI-TRANSFORM-01-B10).
 * SoT: `shared/domain/policy/migration-phase.ts`.
 * Full `PHASE_META` / wrap emission policy remains in `./index.ts`.
 */
export {
  CRI_MIGRATION_PHASE_SCHEMA_VERSION,
  MIGRATION_PHASE_LEVELS,
  isMigrationPhaseLevel,
  createMigrationPhaseRef,
  compareMigrationPhase,
  mapLegacyMigrationPhase,
  migrationPhaseImpliesProductionCutover,
  migrationPhaseImpliesAutomaticKeyRotation,
} from "../../shared/domain/policy/migration-phase";

export type {
  MigrationPhaseLevel,
  MigrationPhaseRef,
} from "../../shared/domain/policy/migration-phase";
