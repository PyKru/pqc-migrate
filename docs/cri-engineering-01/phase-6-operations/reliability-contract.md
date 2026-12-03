---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-OPS-02 — Reliability contract

Uses existing ENG-15 reconcile + continuous-ingest mechanisms. **No distributed bus.**

## Invariants

| Rule | Enforcement |
|---|---|
| Failed / partial reconcile **must not** advance success watermark | `runOperationalReconciliation` only writes WM on `COMPLETED && !incomplete`; helpers `failedOrPartialAdvancesSuccessWatermark(): false` |
| Continuous-ingest cycles **never** write watermarks | Cycle ledger only; WM writer remains reconcile |
| Never emit `CONTINUOUS_INGESTION_READY` | `readinessClaim: null` on cycles + product evidence; `continuousIngestEmitsReady(): false` |
| Unknown / failed / incomplete ≠ healthy | Freshness labels + `inspectContinuousIngestVisibility` / ops-monitor; `unknownEqualsHealthy(): false` |
| Idempotent retries | Ingest content-digest dedup; reconcile re-run after FAILED can establish WM later |

## Cycle lifecycle (persisted)

`PENDING` → `IN_PROGRESS` → `COMPLETED` | `FAILED` | `INCOMPLETE`

Store overlay: `continuousIngestCycles` (additive; no schema bump).

## Operator visibility

- `inspectReconciliationStatus`: `lastFinishedRun`, failed/incomplete counts
- `computeImpactFreshness`: `RECONCILIATION_FAILED` / `RECONCILIATION_INCOMPLETE` when no covering WM
- `buildOpsMonitorReport.continuousIngest`: last cycle status; `readinessClaim: null`

## Explicit non-goals

Distributed bus / multi-host lock · ingest daemon claiming READY · Phase 7 platform IR · dual-inventory merge · prod crypto migrate · SSH/multifile/reconcile-without-merge edits.
