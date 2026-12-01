# Gap Prioritization and Recommendations

## Priority legend

| Priority | Meaning |
|---|---|
| P0 | Blocks honest external benchmark claims or creates safety/assurance regression |
| P1 | High value for next authorized measurement / limited engineering |
| P2 | Useful differentiation; schedule after P1 |
| P3 | Deferred / requires separate authorization (Phase 3, continuous ingest, etc.) |

## Ranked gaps

| ID | Gap | Priority | Type | Recommendation |
|---|---|---|---|---|
| G-PERF-01 | 1k / 10k / 100k workloads **NE** | P1 | Measurement | Authorize a **measurement-only** scale bench; upgrade harness for p99 + RSS; refuse tiers the VM cannot run |
| G-ACC-01 | Population FP/FN rates **NE** | P1 | Measurement | Build stratified labeled research×asset corpus; publish ROC-style rates without changing engines |
| G-CBOM-17 | CycloneDX **1.7** unsupported | P1 | Eng (needs auth) | When authorized: validate/import 1.7 with dual-version support; keep 1.6 default |
| G-CBOM-KIT | Live CBOMkit exchange **NE** | P1 | Measurement | Acquire golden CBOMkit 1.6 fixtures; import/compare `bom-ref` preservation |
| G-DISC-01 | No side-by-side discovery recall vs CBOMkit/scanners | P2 | Measurement | Shared source corpus; independent scoring rubric |
| G-DISC-02 | Cloud/HSM/embedded vendor crypto | P2 | Eng (needs auth) | Inventory protocol + optional collectors; do not fake coverage |
| G-OPS-01 | No scheduled reconcile daemon | P2 | Ops | Pilot cadence/runbook first (ENG-16 L-OPS-01); daemon only if pilot requires |
| G-OPS-02 | Multi-writer store locking | P2 | Eng (needs auth) | External lock/lease if multi-process pilots |
| G-MIG-01 | Production migration orchestration | P3 | Unauthorized | Requires separate authorization; not a BENCH-01 action |
| G-INGEST-01 | Continuous research ingestion | P3 | Unauthorized | Deferred until freshness ops proven in pilot (ENG-14) |
| G-ENT-01 | Unqualified enterprise readiness | P0 (claim hygiene) | Governance | **Do not claim**; keep limitation language in all external materials |
| G-00 | CRI-00 external hold | P3 | Governance | External track only |

## Recommended sequence (measurement-first)

1. **BENCH-01b (authorized measurement):** labeled accuracy corpus + CBOMkit 1.6 fixture import + harness p99/RSS.  
2. **BENCH-01c:** scale tiers 1k→10k→(100k if feasible) with published refusals where not feasible.  
3. **Optional eng (separate A5):** CycloneDX 1.7 dual support.  
4. **Pilot readiness assessment** (roadmap gate) — not feature expansion.  
5. Only then reconsider continuous ingest / broader discovery parity.

## Explicit non-recommendations

- Do not start Phase 3 or CRI-03/04/05 from this benchmark.  
- Do not initiate continuous ingestion or production crypto migration.  
- Do not “fix” performance gaps with synthetic marketing charts.  
- Do not alter historical assurance verdicts to look stronger in the matrix.

## Completion

Benchmark pack published. Implementation authorization remains **none**. Stop.
