# Track A — Scale Validation Program (Proposal)

**Implementation status:** **`IMPLEMENTATION_AUTHORIZED`** (Request A APPROVED + ENG-ORCH-01 grant)  

**Gate-resolution status:** `INGEST_SCALE_AUTHORIZATION_GATE_RESOLUTION_COMPLETE`  
**Product pin:** unmodified `944612e` / `cri-srm-1.6.0`  
**Nature:** Product/ops scale validation boundaries — **not** BENCH-03 synthetic benchmark workloads  
**Execution tree:** [`docs/ops-scale/`](../ops-scale/)

## 1. Objective

Produce representative evidence that operational reconciliation and impact authority remain trustworthy as inventory and claim cardinality grow — without converting demo timings into enterprise SLA claims.

## 2. Entry conditions (met for this grant)

1. Operational behavior under ENG-16/ENG-17 constraints is stable for the intended pilot class.  
2. Representative workloads are explicitly defined (tiers, fixtures, metrics).  
3. Separate human **APPROVED** for this track in [`authorization-request.md`](./authorization-request.md).

## 3. In-scope boundaries

- Documented workload tiers with pass/fail criteria  
- Latency / throughput / reconcile-duration measurements against pinned baseline  
- Explicit “NE / not established” outcomes when infrastructure cannot run a tier  
- Machine-readable report artifacts under `docs/ops-scale/`

## 4. Explicitly out of scope

- Continuous research ingestion (Request B — separate)  
- BENCH-03 / BENCH-04 workload trees (`docs/bench-auth/`) without their own APPROVED  
- Phase 3 / CRI-03…05 product capability  
- Unqualified enterprise-ready or production-scale marketing claims  
- Invented `ACCEPTED_RISK` owners / CRI-00 disposition completion  

## 5. Relationship to BENCH-03

BENCH-03 (`docs/bench-auth/bench-03-scale-reliability-proposal.md`) is a **benchmark-only** synthetic reliability proposal. This track is the **product** scale-validation roadmap item named in the master roadmap. Approving one does **not** approve the other.

## 6. Current enforcement

Request A APPROVED: `docs/ops-scale/` **present**, state **`IMPLEMENTATION_AUTHORIZED`**, enforcement **`IMPLEMENTATION_PERMITTED`**. Production scale remains **not** established.
