/**
 * CRI-COLLECT-04 — Universal Discovery collector contract conformance harness.
 *
 * Public surface for tests and operators. Engineering-only — does not certify
 * production accuracy, continuous ingestion, or SoftHSM-as-hardware.
 */

export {
  CONFORMANCE_CHECKS,
  CONFORMANCE_MATRIX,
  REGISTERED_COLLECTOR_IDS,
  matrixCell,
} from "./matrix";
export type { RegisteredCollectorId } from "./matrix";

export {
  inventoryRegisteredCollectors,
} from "./inventory";
export type { CollectorInventoryEntry } from "./inventory";

export {
  CONFORMANCE_ADAPTERS,
  adapterFor,
} from "./adapters/registry";

export {
  assertSafeTempRoot,
  runAllCollectorConformance,
  runCollectorConformance,
  requireAdapter,
} from "./run";

export {
  c6LeakCanary,
  mutantCollect,
  MUTANT_DEFECTS,
} from "./doubles";
export type { C6LeakSurface } from "./doubles";

export {
  checkC1Determinism,
  checkC2Provenance,
  checkC3EvidenceIntegrity,
  checkC4EvidenceState,
  checkC5Confidence,
  checkC6SecretSafety,
  checkC7ResourceSafety,
  checkC8Idempotency,
  checkC9FailurePartial,
  collectC6ScanBlobs,
  independentSha256,
} from "./checks";

export type {
  CheckFinding,
  CollectorConformanceAdapter,
  ConformanceCheckId,
  ConformanceRunReport,
  ExemptionJustification,
  MatrixApplicability,
  MutantDefectId,
} from "./types";
