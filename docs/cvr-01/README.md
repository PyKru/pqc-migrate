# CVR-01 — End-to-End Cryptographic Vulnerability Response

**Milestone:** CVR-01  
**Package:** `0.1.0` (preserve)  
**Branch:** `main`  
**Current phase:** **Phase 1 independently reviewed** — `PHASE_1_VERIFIED_WITH_LIMITATIONS` (commit `50cbab6`)  

See [phase-1-independent-review-r2/verdict.md](./phase-1-independent-review-r2/verdict.md).  
**Phase 2 remains unauthorized** until explicitly authorized.  
**Not** `PRODUCTION_READY`. Same-agent COI disclosed in the Round-2 verdict.

---

## Phase status

| Phase | Status |
|---|---|
| 0 Baseline & reuse discovery | **Complete** |
| 1 Domain model & case lifecycle | **`PHASE_1_VERIFIED_WITH_LIMITATIONS`** — [R2 verdict](./phase-1-independent-review-r2/verdict.md) |
| 2 Intelligence & exposure integration | **Not started** (unauthorized) |
| 3–7 | Not started |

---

## Non-negotiable boundaries

| Boundary | Rule |
|---|---|
| INV-CUST | Remains `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION` (`6a09229` / `c25e660`) — separate track |
| Historical tracks | P0/P0.1, SEM, PASS-ADV-15, E2E-EXP, TB-REV stay **separate** |
| Hash chain | Tamper-evident within CVR store trust boundary only — **not** an external trust anchor |
| Phase 2 | Gated on explicit authorization after Phase 1 clear verdict |

---

## Documents

| Document | Role |
|---|---|
| [phase-1-residual-remediation-report.md](./phase-1-residual-remediation-report.md) | Residual IND-03..09 implementation (`50cbab6`) |
| [phase-1-independent-review-r2/](./phase-1-independent-review-r2/) | **Round-2 independent verdict** |
| [phase-1-independent-review/](./phase-1-independent-review/) | Round-1 review (findings that drove residual work) |
| [phase-1-remediation-report.md](./phase-1-remediation-report.md) | First remediation (`1787765`) |
