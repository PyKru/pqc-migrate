# Shared Constraints — Continuous Ingest / Scale Auth Gate

**Gate-resolution status:** `INGEST_SCALE_AUTHORIZATION_GATE_RESOLUTION_COMPLETE`  
**Track states:** both **`IMPLEMENTATION_AUTHORIZED`**  
**Enforcement:** `IMPLEMENTATION_PERMITTED`

## Non-claims (locked)

| Non-claim | Meaning |
|---|---|
| `not_continuous_ingestion_ready` | Do not emit readiness claims without IR evidence |
| `not_production_scale_established` | No production-scale performance claim |
| `not_phase_3_authorized` | This ingest/scale pack does not authorize Phase 3 (lab product uses a separate SoT) |
| `not_bench_03_04_workloads_authorized` | BENCH tracks remain separate |
| `not_cri_03_05_product_authorized` | CRI-03…05 require separate grants |
| `not_enterprise_ready` | No unqualified enterprise readiness |
| `not_org_accepted_risk` | No invented `ACCEPTED_RISK` |
| `not_owners_invented` | Owners remain unknown until named by authority |
| `not_self_approved` | Independent Reviewer required |

## Separation rules

1. **Per-track APPROVED only** — Request A does not approve Request B, and vice versa (both happen to be approved independently here).  
2. **Gate resolution ≠ readiness** — `INGEST_SCALE_AUTHORIZATION_GATE_RESOLUTION_COMPLETE` is honesty enforcement history, not `CONTINUOUS_INGESTION_READY`.  
3. **BENCH-03 ≠ SCALE-VALIDATION** — synthetic benchmark workloads under `docs/bench-auth/` are a different track from product scale validation.  
4. **ENG-17 ≠ ingest/scale** — controlled-pilot conditional accept did not open these tracks; the ENG-ORCH-01 product grant did.  
5. **Execution trees present** while `IMPLEMENTATION_AUTHORIZED` — `docs/ops-scale/` and `docs/ops-ingest/` must exist.  
6. **No schema bump** — product tip remains `944612e` / `cri-srm-1.6.0`.

## Forbidden positive status tokens

Do **not** emit as established readiness / production status:

- `CONTINUOUS_INGESTION_READY`
- `SCALE_VALIDATION_AUTHORIZED` (prefer track state `IMPLEMENTATION_AUTHORIZED`; do not use this token as SLA/production-scale claim)
