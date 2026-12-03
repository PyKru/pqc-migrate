import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  CRI_MIGRATION_PHASE_SCHEMA_VERSION,
  MIGRATION_PHASE_LEVELS,
  createMigrationPhaseRef,
  compareMigrationPhase,
  mapLegacyMigrationPhase,
  migrationPhaseImpliesProductionCutover,
  migrationPhaseImpliesAutomaticKeyRotation,
} from "../../../shared/domain/policy/migration-phase";
import {
  createMigrationPhaseRef as fromCore,
  migrationPhaseImpliesProductionCutover as cutoverFromCore,
} from "../../../core/policy-engine/migration-phase";
import { MIGRATION_PHASES, PHASE_META } from "../../../core/policy-engine";
import {
  CRI_TRANSFORM_MIGRATION_PHASE_SLICE,
  scanBoundaries,
} from "../../../scripts/cri-module-boundaries";

describe(CRI_TRANSFORM_MIGRATION_PHASE_SLICE, () => {
  it("seeds shared/domain/policy/migration-phase.ts", () => {
    expect(
      fs.existsSync(
        path.join(process.cwd(), "shared/domain/policy/migration-phase.ts"),
      ),
    ).toBe(true);
    expect([...MIGRATION_PHASE_LEVELS]).toEqual([...MIGRATION_PHASES]);
  });

  it("creates phase refs that never imply cutover or auto key rotation", () => {
    const pqOnly = createMigrationPhaseRef({
      phase: "pq-only",
      notes: "planning label only",
    });
    expect(pqOnly.schemaVersion).toBe(CRI_MIGRATION_PHASE_SCHEMA_VERSION);
    expect(migrationPhaseImpliesProductionCutover(pqOnly)).toBe(false);
    expect(migrationPhaseImpliesAutomaticKeyRotation(pqOnly)).toBe(false);
    expect(() => createMigrationPhaseRef({ phase: "quantum-done" })).toThrow(
      /Unknown/,
    );
    expect(compareMigrationPhase("pq-only", "rsa-legacy")).toBeGreaterThan(0);
  });

  it("maps legacy MigrationPhase onto shared refs and aligns with PHASE_META keys", () => {
    for (const phase of MIGRATION_PHASES) {
      expect(mapLegacyMigrationPhase(phase).phase).toBe(phase);
      expect(PHASE_META[phase]).toBeDefined();
    }
  });

  it("exposes the same helpers via core/policy-engine façade", () => {
    const p = fromCore({ phase: "hybrid-dual" });
    expect(cutoverFromCore(p)).toBe(false);
  });

  it("records tip edge growth from core→shared migration-phase façade", () => {
    const result = scanBoundaries();
    expect(result.phase0CrossPackageEdgeCount).toBe(352);
    // B10 tip was 375; later slices may add more →shared consumer edges.
    expect(result.crossPackageEdgeCount).toBeGreaterThanOrEqual(375);
    const coreShared = result.edgeCounts.find(
      (e) => e.from === "core" && e.to === "shared",
    );
    expect(coreShared?.count).toBeGreaterThanOrEqual(11);
  });
});
