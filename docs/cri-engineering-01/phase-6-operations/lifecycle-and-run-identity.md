---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-OPS-02 — Lifecycle & run identity

Keep machines **distinct**:

| Machine | Identity | Notes |
|---|---|---|
| Reconcile run | `srm-ror…` / `ReconciliationRun` | Sole watermark writer |
| Continuous-ingest cycle | `srm-ic…` / `ContinuousIngestCycleRun` | Links `reconcileRunId`; never READY |
| Scientific `RecordLifecycle` | ACTIVE / … | Not ops freshness |
| Ops freshness | `OperationalFreshnessState` | Overlay only |

Failed cycle status is persisted even when the API throws `LIFECYCLE_VIOLATION` after mandatory reconcile failure — operators can audit retries.
