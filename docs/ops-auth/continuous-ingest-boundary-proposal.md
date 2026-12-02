# Track B — Continuous Research Ingestion (Proposal)

**Implementation status:** **`IMPLEMENTATION_AUTHORIZED`** (Request B APPROVED + ENG-ORCH-01 grant)  

**Gate-resolution status:** `INGEST_SCALE_AUTHORIZATION_GATE_RESOLUTION_COMPLETE`  
**Product pin:** unmodified `944612e` / `cri-srm-1.6.0`  
**Nature:** Continuous / scheduled research feed ingestion with mandatory reconcile coupling  
**Execution tree:** [`docs/ops-ingest/`](../ops-ingest/)

## 1. Objective

Add continuous or scheduled research-source ingestion only when stale-state and reconciliation controls are strong enough that higher feed rates do not amplify unreconciled ACTIVE impact risk.

## 2. Entry conditions (met for this grant)

1. Reconciliation and stale-state handling are sufficiently reliable for the intended operating mode (ENG-15/16 evidence + ENG-17 constraints).  
2. Operator ownership and cadence constraints remain satisfied (ENG-17).  
3. Separate human **APPROVED** for this track in [`authorization-request.md`](./authorization-request.md).

## 3. In-scope boundaries

- Explicit scheduler / webhook / feed adapter design behind existing ingest interfaces  
- Mandatory reconcile / stale detection coupling before new sources become authoritative  
- Provenance, digests, and fail-closed behavior for automated ingest  
- Machine-readable design + runbook under `docs/ops-ingest/`

## 4. Explicitly out of scope

- Product scale validation program (Request A — separate)  
- Auto trust elevation from ingest alone  
- Phase 3 organizational exposure matching  
- Silent bypass of IR-INT / broker custody gates  
- Claiming `CONTINUOUS_INGESTION_READY` without independent review of the product slice  

## 5. Current enforcement

Request B APPROVED: `docs/ops-ingest/` **present**, state **`IMPLEMENTATION_AUTHORIZED`**, enforcement **`IMPLEMENTATION_PERMITTED`**. Readiness remains **not** established.
