# CVR-01 — End-to-End Cryptographic Vulnerability Response

**Milestone:** CVR-01  
**Package:** `0.1.0` (preserve)  
**Branch:** `main`  
**Phase 1:** `PHASE_1_VERIFIED_WITH_LIMITATIONS` (`50cbab6`) — [scope decision](./phase-1-scope-decision.md)  
**Phase 2:** `PHASE_2_SCOPE_APPROVED_AWAITING_IMPLEMENTATION_START` — [scope approval](./phase-2/phase-2-scope-approval.md)  
**Coding:** Phase 2 implementation **not started** — awaits explicit start authorization

---

## Phase status

| Phase | Status |
|---|---|
| 0 Baseline & reuse discovery | **Complete** |
| 1 Domain model & case lifecycle | **`PHASE_1_VERIFIED_WITH_LIMITATIONS`** |
| 2 Research ingestion → technical scope | **Scope approved; coding gated** — [phase-2/](./phase-2/) |
| 3–7 | Not started |

---

## Phase 2 approved boundaries (when coding starts)

1. Research source ingestion and provenance  
2. Structured cryptographic claim extraction  
3. Parameter-set-accurate claim normalization  
4. Research assessment and technical scope  
5. Corrections, retractions, and version history  
6. Adversarial testing and independent-review handoff  

**Out:** organizational exposure matching, risk scoring, migration recommendations, execution.

**Principle:** a verified source ≠ scientifically valid claim; a valid finding ≠ organizational vulnerability.

---

## Non-negotiable boundaries

| Boundary | Rule |
|---|---|
| INV-CUST / PASS-ADV-15 / SEM / E2E / P0.1 | Independent tracks — not absorbed |
| Hash chain | Store trust boundary only |
| R2-09c | Retained non-blocking observation |
| Phase 2 coding | Forbidden until explicit implementation-start authorization |

---

## Documents

| Document | Role |
|---|---|
| [phase-2/phase-2-scope-approval.md](./phase-2/phase-2-scope-approval.md) | Scope approval (coding still gated) |
| [phase-2/](./phase-2/) | Proposal pack @ `3074b8f` |
| [phase-1-scope-decision.md](./phase-1-scope-decision.md) | Phase 1 accepted verdict |
| [phase-1-independent-review-r2/](./phase-1-independent-review-r2/) | Phase 1 Round-2 verdict |
