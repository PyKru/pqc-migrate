# CRI-ENGINEERING-15 — Operational Reconciliation & Stale-Impact Visibility

| Field | Value |
|---|---|
| Assignment | `CRI-ENG-15` |
| Schema | **`cri-srm-1.6.0`** |
| Slice | `CRI-ENGINEERING-15` |
| Baseline | ENG-14 assessment; `cri-srm-1.5.0` / ENG-12 tip `3fdbcae` |
| Status | **`CRI_OPERATIONAL_RECONCILIATION_MVP_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW`** |
| Self-certification | **None** — independent review required |

## What shipped

Minimal operator workflow to:

1. Inspect freshness (never treat unreconciled as current).
2. Run bounded reconciliation with watermark + run history.
3. Invalidate stale ACTIVE impacts before representing them as current.
4. List impacts awaiting reassessment.
5. Export machine-readable reconciliation reports.

## Docs

- [`implementation-report.md`](./implementation-report.md)
- [`runbook.md`](./runbook.md)
- [`handoff-eng16.md`](./handoff-eng16.md) — independent-review handoff

## Boundaries

- No continuous ingestion · no Phase 3 · CRI-00 hold unchanged · no enterprise-ready claim
