# CVR-01 — End-to-End Cryptographic Vulnerability Response

**Milestone:** CVR-01  
**Package:** `0.1.0` (preserve)  
**Branch:** `main`  
**Current phase:** **Phase 0 complete** — implementation coding not started  

Target completion status (after Phases 1–7): `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`  
**Not** `VERIFIED`. **Not** `PRODUCTION_READY`.

---

## Phase status

| Phase | Status |
|---|---|
| 0 Baseline & reuse discovery | **Complete** — [phase-0-baseline.md](./phase-0-baseline.md), [architecture-reuse-map.md](./architecture-reuse-map.md) |
| 1 Domain model & case lifecycle | Not started |
| 2 Intelligence & exposure integration | Not started |
| 3 Risk & migration planning | Not started |
| 4 Controlled response integration | Not started |
| 5 Reassessment & history | Not started |
| 6 End-to-end demonstration | Not started |
| 7 Independent review preparation | Not started |

---

## Non-negotiable boundaries

| Boundary | Rule |
|---|---|
| INV-CUST | Remains `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION` (`6a09229` / `c25e660`) until a **separate** independent reviewer closes it |
| Historical tracks | P0/P0.1, SEM, PASS-ADV-15, E2E-EXP, TB-REV rounds stay **separate** — no aggregate silent PASS |
| Trust mechanisms | Consume existing evidence-trust, custody, subject-binding, assurance APIs — no parallel engines |
| Uncertainty | System must correctly return `UNKNOWN` / `REQUIRES_EXPERT_REVIEW` |
| Synthetic scenarios | Fictional / explicitly synthetic — rumors ≠ confirmed findings |

---

## Precursor (not CVR-01 completion)

An early Emergency CVR spine exists at `intelligence/cvr/` (tip `57aba0f`) with Anthropic-announcement lab fixtures. That slice informs Phase 1+ design; it does **not** satisfy CVR-01 acceptance (CVR-AC-01..20) or independent verification.

Related: `docs/assurance/cryptographic-vulnerability-response/` (precursor pack).

---

## Documents (Phase 0)

| Document | Role |
|---|---|
| [phase-0-baseline.md](./phase-0-baseline.md) | Baseline commit, tests run, assurance statuses, coding gate |
| [architecture-reuse-map.md](./architecture-reuse-map.md) | Existing components, APIs, tests, integration points |

Later phases add architecture, domain model, state machine, threat model, acceptance matrix, test report, known limitations, and independent-review handoff as specified in the CVR-01 assignment.
