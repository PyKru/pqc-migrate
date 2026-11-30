# CVR-01 Phase 2 — Scope Approval (coding still gated)

**Decision date:** 2026-11-30  
**Proposal contract:** `3074b8f` — [phase-2-proposal.md](./phase-2-proposal.md) and companions  
**Phase 1 baseline:** `PHASE_1_VERIFIED_WITH_LIMITATIONS` @ `50cbab6` / scope decision `87b817d`  
**Package:** `0.1.0`

## Status

| Field | Value |
|---|---|
| Proposal / milestone scope | **Approved** against the reviewed proposal only |
| Implementation coding | **NOT AUTHORIZED** — no production code, entities, ingest, or CLI until a further explicit start decision |
| Status string | `PHASE_2_SCOPE_APPROVED_AWAITING_IMPLEMENTATION_START` |

This document approves **what** Phase 2 may implement once coding is separately started.  
It does **not** start implementation. A later message must explicitly authorize coding.

---

## 1. Approved milestone boundaries

When implementation is explicitly started, work is limited to:

1. **Research source ingestion and provenance**  
2. **Structured cryptographic claim extraction**  
3. **Parameter-set-accurate claim normalization**  
4. **Research assessment and technical scope**  
5. **Corrections, retractions, and version history**  
6. **Adversarial testing and independent-review handoff**

Implementation must follow [phase-2-proposal.md](./phase-2-proposal.md), [phase-2-reuse-map.md](./phase-2-reuse-map.md), [phase-2-threat-model.md](./phase-2-threat-model.md), and [phase-2-test-strategy.md](./phase-2-test-strategy.md). Material deviations require a new approval before coding continues.

---

## 2. Explicitly outside this milestone

Do **not** implement under Phase 2:

- Organizational exposure matching / applicability  
- Risk scoring or prioritization  
- Migration recommendations  
- Migration / production execution or orchestration  

Those remain later milestones or independent assurance work.

---

## 3. Critical architectural principle

**A verified source is not necessarily a scientifically valid claim.**  
**A valid cryptographic finding is not automatically an organizational vulnerability.**

Also retained from Phase 1 / proposal:

- Source authenticity ≠ scientific validity ≠ extraction confidence ≠ technical applicability ≠ organizational exposure ≠ operational risk  
- Hash-chain store-boundary limitation (`87b817d`)  
- R2-09c non-blocking observation  
- Historical tracks (P0/P0.1, PASS-ADV-15, INV-CUST, SEM, E2E) remain independent  

---

## 4. Coding gate

| Step | Required |
|---|---|
| Scope approval (this document) | Done |
| Explicit “begin Phase 2 implementation” authorization | **Pending** |
| Coding / runtime changes | **Forbidden until that authorization** |

Target after authorized implementation and tests:  
`PHASE_2_IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`  
— not `VERIFIED` / `PRODUCTION_READY`.
