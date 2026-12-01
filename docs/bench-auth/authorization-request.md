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

- [ ] **APPROVED** — BENCH-04 implementation authorized  
- [ ] **DENIED**  
- [ ] **DEFERRED** — conditions: _______________

Approver / date: _______________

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
