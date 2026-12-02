# BENCH-03 Independent Review (placeholder)

| Field | Value |
|---|---|
| Workload tip | *(fill after tip freeze)* |
| Implementer | Implementation Worker — **must not self-approve** |
| Reviewer | *(Independent Reviewer assignment pending)* |
| Verdict | **PENDING** |

## Required reviewer checks

1. Confirm Request A APPROVED checkbox + BENCH-03 tree present; Request B / `docs/bench-04/` still unauthorized/absent.  
2. Confirm holdout remains `NOT_SEALED` and scientific status `BENCHMARK_REMEDIATION_REQUIRED`.  
3. Reproduce smoke (`npm run bench:03 -- --tiers=SMOKE`) and spot-check T1 metrics against raw tier JSON.  
4. Confirm no product mutate / Phase 3 / ingest / enterprise-ready claims.  
5. Confirm ASSURANCE-BOUNDARY non-certification language intact.  
6. Record PASS / PASS_WITH_LIMITATIONS / REMEDIATION_REQUIRED — implementer must not fill verdict.

**Self-check (implementer):** NOT APPROVED
