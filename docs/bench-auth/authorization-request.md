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

- [ ] **APPROVED** — BENCH-03 implementation authorized  
- [ ] **DENIED**  
- [ ] **DEFERRED** — conditions: _______________

Approver / date: _______________

### Request B — Authorize BENCH-04 implementation

**Track:** CBOM and Ecosystem Interoperability  
**Ask:** Permission to implement and run the scope in `bench-04-cbom-interoperability-proposal.md` against unmodified `944612e` (or a later explicitly pinned baseline), as **benchmark-only** work.

**Approval checkbox (human):**

- [x] **APPROVED** — BENCH-04 implementation authorized  
- [ ] **DENIED**  
- [ ] **DEFERRED** — conditions: _______________

Approver / date: User (ENG-ORCH-01 explicit grant `BENCH-04-WL`) / 2026-12-02

**Workload record:** `docs/bench-04/` · evidence `docs/evidence/bench/bench-04-workloads.json` · status `BENCH_04_CBOM_INTEROPERABILITY_WORKLOADS_COMPLETE` · self-check **NOT APPROVED** (awaits independent review). Does **not** approve Request A / BENCH-03.

## 3. What approval does *not* grant

Even if A and/or B are approved:

- No product-code modifications (unless a **separate** engineering authorization is granted)
- No CRI-00 changes or disposition
- No Phase 3 / CRI-03/04/05
- No production migration or autonomous cryptographic replacement
- No claim of independent scientific validation
- No description of the scientific holdout as sealed
- No unqualified enterprise-readiness claims

## 4. Default if no response

Treat both tracks as **not authorized**. Remain stopped at this boundary.

## 5. Gate-resolution record (engineering — not track approval)

| Field | Value |
|---|---|
| Slice | `BENCH-AUTH-GATE-RESOLUTION` |
| Status | `BENCH_AUTH_AUTHORIZATION_GATE_RESOLUTION_COMPLETE` |
| Date | 2026-12-02 |
| Effect on Request A / Request B | **None** — both tracks remain `NOT_AUTHORIZED`; APPROVED remains unchecked |
| Narrative | [`gate-resolution.md`](./gate-resolution.md) |
| Evidence | [`docs/evidence/bench/authorization-gate.json`](../evidence/bench/authorization-gate.json) |

This section records that the **authorization gate** was machine-locked under an explicit per-slice grant. It is **not** human APPROVED evidence for BENCH-03 or BENCH-04 implementation.

## 6. Decision-pack honesty record (engineering — not track approval)

| Field | Value |
|---|---|
| Slice | `BENCH-REQUEST-AB-DECISION-PACK` |
| Status | `BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE` |
| Decision state | `AWAITING_HUMAN_REQUEST_AB_DECISION` |
| Date | 2026-12-02 |
| Effect on Request A / Request B | **None** — both tracks remain `NOT_AUTHORIZED`; APPROVED remains unchecked; decision-pack honesty ≠ approval |
| Narrative | [`decision-pack/decision-pack-honesty.md`](./decision-pack/decision-pack-honesty.md) |
| Dossiers | [`decision-pack/request-a-decision-dossier.md`](./decision-pack/request-a-decision-dossier.md) · [`decision-pack/request-b-decision-dossier.md`](./decision-pack/request-b-decision-dossier.md) |
| Evidence | [`docs/evidence/bench/request-ab-decision-pack.json`](../evidence/bench/request-ab-decision-pack.json) |

This section records that the **Request A/B decision pack** was machine-locked under an explicit per-slice grant. It is **not** human APPROVED evidence for BENCH-03 or BENCH-04 implementation.

## 7. Request B workload authorization record (BENCH-04-WL)

| Field | Value |
|---|---|
| Slice | `BENCH-04-WL` |
| Status | `BENCH_04_CBOM_INTEROPERABILITY_WORKLOADS_COMPLETE` |
| Date | 2026-12-02 |
| Request B | **APPROVED** (this file §2) |
| Request A | Still unchecked / `NOT_AUTHORIZED` |
| Execution tree | `docs/bench-04/` |
| Evidence | [`docs/evidence/bench/bench-04-workloads.json`](../evidence/bench/bench-04-workloads.json) |
| Distinct from | ADV-DISC-008 schema CI (`cbom:schema-validate`) |
| Product code modified | **No** (benchmark-only) |
| Self-check | **NOT APPROVED** — awaiting independent review |

This section records the **authorized BENCH-04 workload** execution under the ENG-ORCH-01 explicit grant. It does **not** authorize BENCH-03, Phase 3, continuous ingest/scale, or self-approval.
