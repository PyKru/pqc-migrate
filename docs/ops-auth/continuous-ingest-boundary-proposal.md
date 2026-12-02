# Track B — Continuous Research Ingestion (Proposal)

**Implementation status:** **`NOT_AUTHORIZED`** until Request B is approved  

**Gate-resolution status:** `INGEST_SCALE_AUTHORIZATION_GATE_RESOLUTION_COMPLETE` (enforcement only — not Request B APPROVED)  
**Proposed product pin:** unmodified `944612e` / `cri-srm-1.6.0`  
**Nature:** Continuous / scheduled research feed ingestion — deliberately deferred

## 1. Objective (if later authorized)

Add continuous or scheduled research-source ingestion only when stale-state and reconciliation controls are strong enough that higher feed rates do not amplify unreconciled ACTIVE impact risk.

## 2. Entry conditions (must hold before APPROVED work begins)

1. Reconciliation and stale-state handling are sufficiently reliable for the intended operating mode (ENG-15/16 evidence + any required follow-on).  
2. Operator ownership and cadence constraints remain satisfied (ENG-17).  
3. Separate human **APPROVED** for this track in [`authorization-request.md`](./authorization-request.md).

## 3. In-scope boundaries (proposal only)

- Explicit scheduler / webhook / feed adapter design behind existing ingest interfaces  
- Mandatory reconcile / stale detection coupling before new sources become authoritative  
- Provenance, digests, and fail-closed behavior for automated ingest  
- Machine-readable design + runbook under a future `docs/ops-ingest/` tree **only after APPROVED**

## 4. Explicitly out of scope (even if Request B is later approved)

- Product scale validation program (Request A — separate)  
- Auto trust elevation from ingest alone  
- Phase 3 organizational exposure matching  
- Silent bypass of IR-INT / broker custody gates  
- Claiming `CONTINUOUS_INGESTION_READY` without independent review of the product slice  

## 5. Why deferred today

Master roadmap and ENG-14/17 packs record that continuous ingestion would amplify unreconciled-mutation risk. ENG-17 conditional accept explicitly does **not** authorize continuous ingest.

## 6. Current enforcement

Until Request B is APPROVED: keep `docs/ops-ingest/` **absent**, state **`NOT_AUTHORIZED`**, enforcement **`STOP_NO_IMPLEMENTATION`**.
