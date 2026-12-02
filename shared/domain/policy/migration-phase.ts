/**
 * Shared migration-phase labels (CRI-TRANSFORM-01-B10).
 *
 * Capability-agnostic phase identifiers for estate cutover planning.
 * Labels alone never authorize production cutover, automatic key rotation,
 * or hold reopen. Full `PHASE_META` / wrap emission policy remains in
 * `core/policy-engine`.
 */

export const CRI_MIGRATION_PHASE_SCHEMA_VERSION =
  "cri-migration-phase-1.0.0" as const;

/** Ordered from classical-legacy toward PQ-only writes. */
export const MIGRATION_PHASE_LEVELS = [
  "rsa-legacy",
  "hybrid-dual",
  "pq-primary",
  "pq-only",
] as const;

export type MigrationPhaseLevel = (typeof MIGRATION_PHASE_LEVELS)[number];

export interface MigrationPhaseRef {
  schemaVersion: typeof CRI_MIGRATION_PHASE_SCHEMA_VERSION;
  phase: MigrationPhaseLevel;
  /** Operator note — never a cutover grant. */
  notes?: string;
}

export function isMigrationPhaseLevel(
  value: string,
): value is MigrationPhaseLevel {
  return (MIGRATION_PHASE_LEVELS as readonly string[]).includes(value);
}

export function createMigrationPhaseRef(input: {
  phase: MigrationPhaseLevel | string;
  notes?: string;
}): MigrationPhaseRef {
  const phase = String(input.phase).trim();
  if (!isMigrationPhaseLevel(phase)) {
    throw new Error(
      `Unknown migration phase "${input.phase}". Expected one of: ${MIGRATION_PHASE_LEVELS.join(", ")}`,
    );
  }
  return {
    schemaVersion: CRI_MIGRATION_PHASE_SCHEMA_VERSION,
    phase,
    ...(input.notes !== undefined ? { notes: input.notes } : {}),
  };
}

/** Compare progress toward PQ-only (higher index = further along). */
export function compareMigrationPhase(
  a: MigrationPhaseLevel,
  b: MigrationPhaseLevel,
): number {
  return MIGRATION_PHASE_LEVELS.indexOf(a) - MIGRATION_PHASE_LEVELS.indexOf(b);
}

/**
 * Map legacy `MigrationPhase` string unions onto the shared ref.
 * Unknown values throw — do not invent phases.
 */
export function mapLegacyMigrationPhase(
  phase: MigrationPhaseLevel | string,
  notes?: string,
): MigrationPhaseRef {
  return createMigrationPhaseRef({ phase, notes });
}

/**
 * Phase labels never authorize production cryptographic migration or
 * automatic key rotation by themselves — even `pq-only`.
 */
export function migrationPhaseImpliesProductionCutover(
  _phase: MigrationPhaseRef,
): false {
  return false;
}

export function migrationPhaseImpliesAutomaticKeyRotation(
  _phase: MigrationPhaseRef,
): false {
  return false;
}
