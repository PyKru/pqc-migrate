# Authorization Request — Scale Validation and Continuous Ingest

**Requester:** CRI operations / gated-roadmap workstream  
**Date:** 2026-12-02  
**Type:** Scope authorization (product implementation under ENG-ORCH-01 explicit grant)

## 1. Context preserved

| Baseline | Value |
|---|---|
| Product | `944612e` |
| Schema | `cri-srm-1.6.0` |
| ENG-16 | `VERIFIED_WITH_LIMITATIONS` |
| ENG-17 | `CRI_CONTROLLED_PILOT_CONDITIONAL_ACCEPT_WITH_LIMITATIONS` |
| CRI-00 disposition | `CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE` |
| BENCH-03 / BENCH-04 | Gate resolution complete; BENCH tracks not granted by this request (BENCH-04 later separately APPROVED) |
| Phase 3 | Not granted by this request — see separate lab product SoT (`docs/cvr-01/phase-3/`); CRI-00 EXTERNAL_HOLD retained |

All historical assurance verdicts remain unchanged by this request.

## 2. Requests (separately approvable)

### Request A — Authorize SCALE-VALIDATION implementation

**Track:** Scale Validation Program  
**Ask:** Permission to implement **only** the boundaries in [`scale-validation-boundary-proposal.md`](./scale-validation-boundary-proposal.md) against unmodified `944612e` (or a later explicitly pinned baseline), after entry conditions are met.

**Approval checkbox (human):**

- [x] **APPROVED** — SCALE-VALIDATION implementation authorized  
- [ ] **DENIED**  
- [ ] **DEFERRED** — conditions: _______________

Approver / date: Project user via ENG-ORCH-01 explicit grant / 2026-12-02

### Request B — Authorize CONTINUOUS-INGEST implementation

**Track:** Continuous Research Ingestion  
**Ask:** Permission to implement **only** the boundaries in [`continuous-ingest-boundary-proposal.md`](./continuous-ingest-boundary-proposal.md) against unmodified `944612e` (or a later explicitly pinned baseline), after entry conditions are met.

**Approval checkbox (human):**

- [x] **APPROVED** — CONTINUOUS-INGEST implementation authorized  
- [ ] **DENIED**  
- [ ] **DEFERRED** — conditions: _______________

Approver / date: Project user via ENG-ORCH-01 explicit grant / 2026-12-02

## 3. What approval does *not* grant

Even with A and B approved:

- No Phase 3 / CRI-03 / CRI-04 / CRI-05 product capability from *this* request (Phase 3 lab product uses a separate SoT; CRI-03…05 remain ungated here)  
- No BENCH-03 / BENCH-04 workloads (see `docs/bench-auth/`) without separate per-track APPROVED  
- No invented `ACCEPTED_RISK` owners or silent CRI-00 disposition completion  
- No unqualified enterprise-readiness, SLA certification, or production-scale claims  
- No automatic cross-authorization beyond the approved tracks  
- **No `CONTINUOUS_INGESTION_READY`** without independent review evidence  

## 4. Default if no response

Historically: treat both tracks as **not authorized** / `STOP_NO_IMPLEMENTATION`.  
**Current:** both tracks are **APPROVED** under the ENG-ORCH-01 explicit grant recorded 2026-12-02.

**Do not emit `CONTINUOUS_INGESTION_READY`.** Prefer track state `IMPLEMENTATION_AUTHORIZED` over legacy token `SCALE_VALIDATION_AUTHORIZED` as a readiness claim.

## 5. Gate-resolution record (engineering — not readiness)

| Field | Value |
|---|---|
| Slice | `INGEST-SCALE-AUTH-GATE-RESOLUTION` |
| Status | `INGEST_SCALE_AUTHORIZATION_GATE_RESOLUTION_COMPLETE` |
| Date | 2026-12-02 |
| Effect on Request A / Request B | **Product grant recorded** — both tracks `IMPLEMENTATION_AUTHORIZED`; APPROVED checked |
| Narrative | [`gate-resolution.md`](./gate-resolution.md) |
| Evidence | [`docs/evidence/cri/ingest-scale-authorization-gate.json`](../evidence/cri/ingest-scale-authorization-gate.json) |

Gate-resolution honesty remains complete. Track **implementation** authorization is separate and now granted; **readiness** remains pending independent review.
