# Authorization Request — Scale Validation and Continuous Ingest

**Requester:** CRI operations / gated-roadmap workstream  
**Date:** 2026-12-02  
**Type:** Scope authorization only (no implementation under this document)

## 1. Context preserved

| Baseline | Value |
|---|---|
| Product | `944612e` |
| Schema | `cri-srm-1.6.0` |
| ENG-16 | `VERIFIED_WITH_LIMITATIONS` |
| ENG-17 | `CRI_CONTROLLED_PILOT_CONDITIONAL_ACCEPT_WITH_LIMITATIONS` |
| CRI-00 disposition | `CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE` |
| BENCH-03 / BENCH-04 | Gate resolution complete; tracks `NOT_AUTHORIZED` |
| Phase 3 | Kickoff readiness complete; implementation `NOT_AUTHORIZED` |

All historical assurance verdicts remain unchanged by this request.

## 2. Requests (separately approvable)

### Request A — Authorize SCALE-VALIDATION implementation

**Track:** Scale Validation Program  
**Ask:** Permission to implement **only** the boundaries in [`scale-validation-boundary-proposal.md`](./scale-validation-boundary-proposal.md) against unmodified `944612e` (or a later explicitly pinned baseline), after entry conditions are met.

**Approval checkbox (human):**

- [ ] **APPROVED** — SCALE-VALIDATION implementation authorized  
- [ ] **DENIED**  
- [ ] **DEFERRED** — conditions: _______________

Approver / date: _______________

### Request B — Authorize CONTINUOUS-INGEST implementation

**Track:** Continuous Research Ingestion  
**Ask:** Permission to implement **only** the boundaries in [`continuous-ingest-boundary-proposal.md`](./continuous-ingest-boundary-proposal.md) against unmodified `944612e` (or a later explicitly pinned baseline), after entry conditions are met.

**Approval checkbox (human):**

- [ ] **APPROVED** — CONTINUOUS-INGEST implementation authorized  
- [ ] **DENIED**  
- [ ] **DEFERRED** — conditions: _______________

Approver / date: _______________

## 3. What approval does *not* grant

Even if A and/or B are approved later:

- No Phase 3 / CRI-03 / CRI-04 / CRI-05 product capability without separate grants  
- No BENCH-03 / BENCH-04 workloads (see `docs/bench-auth/`) without separate per-track APPROVED  
- No invented `ACCEPTED_RISK` owners or silent CRI-00 disposition completion  
- No unqualified enterprise-readiness, SLA certification, or production-scale claims  
- No automatic cross-authorization of the sibling track  

## 4. Default if no response

Treat both tracks as **not authorized**. Remain stopped: `STOP_NO_IMPLEMENTATION`.  
**Do not emit `CONTINUOUS_INGESTION_READY`.** **Do not emit `SCALE_VALIDATION_AUTHORIZED`.**

## 5. Gate-resolution record (engineering — not track approval)

| Field | Value |
|---|---|
| Slice | `INGEST-SCALE-AUTH-GATE-RESOLUTION` |
| Status | `INGEST_SCALE_AUTHORIZATION_GATE_RESOLUTION_COMPLETE` |
| Date | 2026-12-02 |
| Effect on Request A / Request B | **None** — both tracks remain `NOT_AUTHORIZED`; APPROVED remains unchecked |
| Narrative | [`gate-resolution.md`](./gate-resolution.md) |
| Evidence | [`docs/evidence/cri/ingest-scale-authorization-gate.json`](../evidence/cri/ingest-scale-authorization-gate.json) |

This section records that the **authorization gate** was machine-locked under an explicit per-slice grant. It is **not** human APPROVED evidence for scale validation or continuous ingest implementation.
