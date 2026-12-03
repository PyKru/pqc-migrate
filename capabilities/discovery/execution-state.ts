/**
 * CRI-COLLECT-01 — derive CollectorExecutionState from collector failures.
 *
 * Standing product `limitations[]` banners alone do NOT force
 * COMPLETED_WITH_LIMITATIONS. Per-collector CollectionStatus remains SoT for
 * failure rows; this is additive run metadata only.
 */

import type {
  CollectionStatus,
  CollectorExecutionState,
  CollectorFailure,
} from "./types";

export type DeriveExecutionStateInput = {
  failures: CollectorFailure[];
  /** When set, evaluate completeness for this collector preferentially. */
  focusCollectorId?: string;
};

function isHardFailure(status: CollectionStatus): boolean {
  return status === "failed" || status === "timeout";
}

function isLimitationStatus(status: CollectionStatus): boolean {
  return status === "partial" || status === "skipped";
}

/**
 * Derive run execution state after collectors finish.
 * CANCELLED / NOT_STARTED / RUNNING are for callers that track lifecycle
 * outside a completed runDiscovery return.
 */
export function deriveCollectorExecutionState(
  input: DeriveExecutionStateInput,
): CollectorExecutionState {
  const { failures, focusCollectorId } = input;

  if (focusCollectorId) {
    const focusFailures = failures.filter(
      (f) => f.collectorId === focusCollectorId,
    );
    if (focusFailures.some((f) => isHardFailure(f.status))) {
      return "FAILED";
    }
    const siblingHard = failures.some(
      (f) =>
        f.collectorId !== focusCollectorId && isHardFailure(f.status),
    );
    if (siblingHard) return "COMPLETED_WITH_LIMITATIONS";
    if (focusFailures.some((f) => isLimitationStatus(f.status))) {
      return "COMPLETED_WITH_LIMITATIONS";
    }
    return "COMPLETED";
  }

  if (failures.some((f) => isHardFailure(f.status))) {
    return "FAILED";
  }
  if (failures.some((f) => isLimitationStatus(f.status))) {
    return "COMPLETED_WITH_LIMITATIONS";
  }
  return "COMPLETED";
}
