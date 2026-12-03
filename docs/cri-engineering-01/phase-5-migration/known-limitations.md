---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-MIGRATION-02 — Known limitations

| Id | Limitation | Disposition |
|---|---|---|
| M2-01 | Lab/synthetic relationships only | Locked |
| M2-02 | ADV-006 multi-file store ≠ one journal TX (power-loss residual) | Carry-forward |
| M2-03 | Relationship digests prove consistency, not org authenticity | Honesty |
| M2-04 | No durable CVR multi-run closure set for RESOLVED | Deferred |
| M2-05 | No operator CLI for relationship authoring | Deferred |
| M2-06 | Does not close production orchestration gap | Locked |
| M2-07 | Phase 3 SSH remediations + Phase 4 reconcile honesty must stay | Carry-forward |

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · product Phase 3 / BENCH expansion **NOT_AUTHORIZED** · FORBIDDEN auto-replace · no rename · no prod crypto · never emit `CONTINUOUS_INGESTION_READY` · no dual-inventory merge.
