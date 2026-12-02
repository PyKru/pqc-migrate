# Track A — Scale Validation Program (Proposal)

**Implementation status:** **`NOT_AUTHORIZED`** until Request A is approved  

**Gate-resolution status:** `INGEST_SCALE_AUTHORIZATION_GATE_RESOLUTION_COMPLETE` (enforcement only — not Request A APPROVED)  
**Proposed product pin:** unmodified `944612e` / `cri-srm-1.6.0`  
**Nature:** Product/ops scale validation boundaries — **not** BENCH-03 synthetic benchmark workloads

## 1. Objective (if later authorized)

Produce representative evidence that operational reconciliation and impact authority remain trustworthy as inventory and claim cardinality grow — without converting demo timings into enterprise SLA claims.

## 2. Entry conditions (must hold before APPROVED work begins)

1. Operational behavior under ENG-16/ENG-17 constraints is stable for the intended pilot class.  
2. Representative workloads are explicitly defined (tiers, fixtures, metrics).  
3. Separate human **APPROVED** for this track in [`authorization-request.md`](./authorization-request.md).

## 3. In-scope boundaries (proposal only)

- Documented workload tiers with pass/fail criteria  
- Latency / throughput / reconcile-duration measurements against pinned baseline  
- Explicit “NE / not established” outcomes when infrastructure cannot run a tier  
- Machine-readable report artifacts under a future `docs/ops-scale/` tree **only after APPROVED**

## 4. Explicitly out of scope (even if Request A is later approved)

- Continuous research ingestion (Request B — separate)  
- BENCH-03 / BENCH-04 workload trees (`docs/bench-auth/`) without their own APPROVED  
- Phase 3 / CRI-03…05 product capability  
- Unqualified enterprise-ready or production-scale marketing claims  
- Invented `ACCEPTED_RISK` owners / CRI-00 disposition completion  

## 5. Relationship to BENCH-03

BENCH-03 (`docs/bench-auth/bench-03-scale-reliability-proposal.md`) is a **benchmark-only** synthetic reliability proposal. This track is the **product** scale-validation roadmap item named in the master roadmap. Approving one does **not** approve the other.

## 6. Current enforcement

Until Request A is APPROVED: keep `docs/ops-scale/` **absent**, state **`NOT_AUTHORIZED`**, enforcement **`STOP_NO_IMPLEMENTATION`**.
