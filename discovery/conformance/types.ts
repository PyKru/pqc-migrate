/**
 * CRI-COLLECT-04 — Universal Discovery collector contract conformance types.
 *
 * Engineering-only harness vocabulary. Does not invent a parallel inventory SoT.
 * Does not change historical verdict/evidence meaning.
 */

import type { ConfidenceBand } from "../../capabilities/discovery/confidence";
import type {
  CollectorContext,
  CollectorResult,
  DiscoveryCollector,
} from "../collectors/contract";
import type {
  CollectionSourceKind,
  CollectorFailure,
  DiscoveryObservation,
  ObservationKind,
} from "../types";

export type ConformanceCheckId =
  | "C1_determinism"
  | "C2_provenance"
  | "C3_evidence_integrity"
  | "C4_evidence_state"
  | "C5_confidence"
  | "C6_secret_safety"
  | "C7_resource_safety"
  | "C8_idempotency_duplicates"
  | "C9_failure_partial";

export type MatrixApplicability =
  | "universal"
  | "collector-specific"
  | "unsupported";

export type ExemptionJustification = {
  checkId: ConformanceCheckId;
  reason: string;
  /** Contract / hold reference (docs path or ADV id). */
  normativeRef: string;
};

export type CollectorContractProfile = {
  collectorId: string;
  expectedObservationKinds: ObservationKind[];
  expectedCollectionSourceKind?: CollectionSourceKind;
  /** When true, sharedProvenance overlay is required on every observation evidence row. */
  requiresSharedProvenance: boolean;
  /** Allowed confidence bands for this collector (ordinal honesty). */
  allowedConfidenceBands: ConfidenceBand[];
  /** Max ordinal confidence allowed (anti-inflation). */
  maxConfidence: number;
  /** How contentFingerprint is independently verifiable. */
  fingerprintMode:
    | "file-bytes"
    | "derived-string"
    | "telemetry-artifact-hash"
    | "not-independently-bound";
};

export type AdapterFixture = {
  /** Absolute roots for filesystem collectors. */
  filesystemRoots?: string[];
  /** Absolute roots for passive-network. */
  passiveTelemetryRoots?: string[];
  /** Paths whose raw bytes are the independent fingerprint oracle. */
  fingerprintSources?: Array<{
    sourceReferenceSubstring: string;
    absolutePath: string;
  }>;
  /** Resource-bound probe: oversized file path (must yield FILE_TOO_LARGE / skip). */
  oversizedPath?: string;
  /** Private-key material path that must be refused / not inventoried as secret. */
  privateKeyPath?: string;
  /** Empty / no-candidate root for failure semantics. */
  emptyRoot?: string;
  /** Malformed candidate path for partial semantics. */
  malformedPath?: string;
};

export type CollectorConformanceAdapter = {
  collectorId: string;
  profile: CollectorContractProfile;
  exemptions: ExemptionJustification[];
  /**
   * offline-live: invoke the real registered collector against independent fixtures.
   * shape-double: contract checks run against a well-formed offline double (no network).
   */
  mode: "offline-live" | "shape-double";
  prepareFixture(tmpRoot: string): Promise<AdapterFixture>;
  /**
   * Optional shape double used when mode === "shape-double" or for mutation baselines.
   * Must not perform network / cloud / privileged I/O.
   */
  shapeCollect?: (ctx: CollectorContext) => Promise<CollectorResult>;
};

export type CheckFinding = {
  checkId: ConformanceCheckId;
  collectorId: string;
  ok: boolean;
  detail: string;
  exempted?: boolean;
};

export type ConformanceRunReport = {
  collectorId: string;
  mode: CollectorConformanceAdapter["mode"];
  findings: CheckFinding[];
  observationCount: number;
  failureCount: number;
  passed: boolean;
  /** Present when harness temp-root cleanup failed (R5 — must be visible). */
  cleanupError?: string;
};

export type MutantDefectId =
  | "provenance_swap"
  | "confidence_inflation"
  | "state_promotion"
  | "unstable_ids"
  | "fingerprint_mismatch"
  | "key_leak"
  | "incomplete_as_complete"
  | "duplicates"
  | "budget_bypass";

export type {
  CollectorContext,
  CollectorResult,
  DiscoveryCollector,
  DiscoveryObservation,
  CollectorFailure,
};
