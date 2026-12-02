# Authorization Request — BENCH-03 and BENCH-04

**Requester:** Benchmark / assurance workstream  
**Date:** 2026-12-01  
**Type:** Scope authorization only (no implementation under this document)

## 1. Context preserved

| Baseline | Value |
|---|---|
| Product | `944612e` |
| Schema | `cri-srm-1.6.0` |
| BENCH-02 | `e4228be` |
| BENCH-02-R1 | `c3d1cf9` |
| BENCH-02-R2 | `90f135a` |
| BENCH-02-R3 | `a7db694` |
| Scientific status | `BENCHMARK_REMEDIATION_REQUIRED` |
| Holdout | `NOT_SEALED` |

All existing benchmark artifacts and historical assurance verdicts remain unchanged by this request.

## 2. Requests (separately approvable)

### Request A — Authorize BENCH-03 implementation

**Track:** Scale and Operational Reliability  
**Ask:** Permission to implement and run the scope in `bench-03-scale-reliability-proposal.md` against unmodified `944612e` (or a later explicitly pinned baseline), as **benchmark-only** work.

**Approval checkbox (human):**

- [x] **APPROVED** — BENCH-03 implementation authorized  
- [ ] **DENIED**  
- [ ] **DEFERRED** — conditions: _______________

Approver / date: User (ENG-ORCH-01 explicit grant `BENCH-03-WL` via Engineering Coordinator relay) / 2026-12-02

**Workload record:** `docs/bench-03/` · evidence `docs/evidence/bench/bench-03-workloads.json` · status `BENCH_03_SCALE_RELIABILITY_WORKLOADS_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW` · token `BENCH_03_AUTHORIZED` · self-check **NOT APPROVED** (awaits independent review). Does **not** approve Request B / BENCH-04 by itself.

### Request B — Authorize BENCH-04 implementation

**Track:** CBOM and Ecosystem Interoperability  
**Ask:** Permission to implement and run the scope in `bench-04-cbom-interoperability-proposal.md` against unmodified `944612e` (or a later explicitly pinned baseline), as **benchmark-only** work.

**Approval checkbox (human):**

- [x] **APPROVED** — BENCH-04 implementation authorized  
- [ ] **DENIED**  
- [ ] **DEFERRED** — conditions: _______________

Approver / date: User (ENG-ORCH-01 explicit grant `BENCH-04-WL`) / 2026-12-02

**Workload record:** `docs/bench-04/` · evidence `docs/evidence/bench/bench-04-workloads.json` · status `BENCH_04_CBOM_INTEROPERABILITY_WORKLOADS_COMPLETE` · token `BENCH_04_AUTHORIZED` · self-check **NOT APPROVED** (awaits independent review). Does **not** approve Request A / BENCH-03 by itself.

## 3. What approval does *not* grant

Even if A and/or B are approved:

- No product-code modifications (unless a **separate** engineering authorization is granted)
- No CRI-00 changes or disposition
- No Phase 3 / CRI-03/04/05 beyond already-authorized lab scopes on main
- No production migration or autonomous cryptographic replacement
- No claim of independent scientific validation
- No description of the scientific holdout as sealed
- No unqualified enterprise-readiness claims
- No self-approval of either workload track (Independent Reviewer required)

## 4. Default if no response

Treat both tracks as **not authorized**. Remain stopped at this boundary.

## 5. Gate-resolution record (engineering — not track approval)

| Field | Value |
|---|---|
| Slice | `BENCH-AUTH-GATE-RESOLUTION` |
| Status | `BENCH_AUTH_AUTHORIZATION_GATE_RESOLUTION_COMPLETE` |
| Date | 2026-12-02 |
| Effect on Request A / Request B | **None at gate-lock time** — later §2 checkboxes record separate human grants |
| Narrative | [`gate-resolution.md`](./gate-resolution.md) |
| Evidence | [`docs/evidence/bench/authorization-gate.json`](../evidence/bench/authorization-gate.json) |

This section records that the **authorization gate** was machine-locked under an explicit per-slice grant. It is **not** itself human APPROVED evidence for BENCH-03 or BENCH-04 implementation.

## 6. Decision-pack honesty record (engineering — not track approval)

| Field | Value |
|---|---|
| Slice | `BENCH-REQUEST-AB-DECISION-PACK` |
| Status | `BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE` |
| Decision state | `REQUEST_A_AND_B_APPROVED` |
| Date | 2026-12-02 |
| Effect on Request A / Request B | Live state after separate ENG-ORCH-01 grants — both §2 APPROVED checkboxes checked; honesty package ≠ self-approval |
| Narrative | [`decision-pack/decision-pack-honesty.md`](./decision-pack/decision-pack-honesty.md) |
| Dossiers | [`decision-pack/request-a-decision-dossier.md`](./decision-pack/request-a-decision-dossier.md) · [`decision-pack/request-b-decision-dossier.md`](./decision-pack/request-b-decision-dossier.md) |
| Evidence | [`docs/evidence/bench/request-ab-decision-pack.json`](../evidence/bench/request-ab-decision-pack.json) |

This section records that the **Request A/B decision pack** was machine-locked under an explicit per-slice grant. Decision-pack honesty alone was **not** approval; Request A and Request B APPROVED are recorded in §2 from separate user grants.

## 7. BENCH-03 workload record (post–Request A APPROVED)

| Field | Value |
|---|---|
| Slice | `BENCH-03-WL` |
| Status | `BENCH_03_SCALE_RELIABILITY_WORKLOADS_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW` |
| Token | `BENCH_03_AUTHORIZED` |
| Execution tree | [`docs/bench-03/`](../bench-03/) |
| Evidence | [`docs/evidence/bench/bench-03-workloads.json`](../evidence/bench/bench-03-workloads.json) |
| Holdout | Still `NOT_SEALED` |
| Scientific | Still `BENCHMARK_REMEDIATION_REQUIRED` |
| Self-check | **NOT APPROVED** — Independent Reviewer required |

## 8. Request B workload authorization record (BENCH-04-WL)

| Field | Value |
|---|---|
| Slice | `BENCH-04-WL` |
| Status | `BENCH_04_CBOM_INTEROPERABILITY_WORKLOADS_COMPLETE` |
| Date | 2026-12-02 |
| Request B | **APPROVED** (this file §2) |
| Token | `BENCH_04_AUTHORIZED` |
| Execution tree | `docs/bench-04/` |
| Evidence | [`docs/evidence/bench/bench-04-workloads.json`](../evidence/bench/bench-04-workloads.json) |
| Distinct from | ADV-DISC-008 schema CI (`cbom:schema-validate`) |
| Product code modified | **No** (benchmark-only) |
| Self-check | **NOT APPROVED** — awaiting independent review |

This file records **both** authorized workload tracks under separate ENG-ORCH-01 grants. It does **not** authorize sealed holdout, enterprise readiness, or self-approval.
