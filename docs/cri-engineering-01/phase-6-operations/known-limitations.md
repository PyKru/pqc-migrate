---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-OPS-02 — Known limitations

| Id | Limitation | Disposition |
|---|---|---|
| O2-01 | Same-host process lock only (L-OPS-03) | Retained — no multi-host claim |
| O2-02 | No always-on ingest daemon | By design |
| O2-03 | Ingest may quarantine before reconcile fails | Documented; digest-idempotent retry |
| O2-04 | No new CLI command required for this slice | Library + ops-monitor visibility |
| O2-05 | READY remains forbidden forever until separate readiness IR | Locked |
| O2-06 | Phase 3–5 honesty surfaces untouched | Carry-forward |

## Holds

CRI-00 EXTERNAL_HOLD · product Phase 3 / BENCH **NOT_AUTHORIZED** · FORBIDDEN auto-replace · no rename · no prod crypto · never emit `CONTINUOUS_INGESTION_READY` · no dual-inventory merge.
