---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-DISCOVERY-02 — Known limitations

| Id | Limitation | Disposition |
|---|---|---|
| D2-01 | Dual SoTs remain; **no** type unification | By design (ADR 0002) |
| D2-02 | Correspondences never assert `crossModelEquivalence` | Locked |
| D2-03 | Heuristic location/algorithm matching is weak / incomplete | Honest candidate only |
| D2-04 | Reconcile does not mint INV-CUST or exposure CONFIRMED | Locked (discovered ≠ confirmed) |
| D2-05 | No durable correspondence store / UI / CLI yet | Deferred |
| D2-06 | Model A infra assessors still write Model A only | By design |
| D2-07 | Phase 3 SSH R1–R3 fingerprint/INV-CUST remediations must be preserved | Carry-forward |
| D2-08 | Product Phase 3 / BENCH-03/04 expansion still **NOT_AUTHORIZED** | Hold |

## Holds (unchanged)

CRI-00 EXTERNAL_HOLD · no prod crypto · no rename to `cri` · never emit `CONTINUOUS_INGESTION_READY` · FORBIDDEN auto-replace · hard-false façade locks.
