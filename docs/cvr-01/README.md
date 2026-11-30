# CVR-01 — End-to-End Cryptographic Vulnerability Response

**Milestone:** CVR-01  
**Package:** `0.1.0` (preserve)  
**Branch:** `main`  
**Current phase:** **Phase 1 verified with limitations** — `PHASE_1_VERIFIED_WITH_LIMITATIONS` (`50cbab6` / review `d4e69c8`)  

**Scope decision:** [phase-1-scope-decision.md](./phase-1-scope-decision.md) — verification accepted; **Phase 2 not authorized**.  
**Not** `PRODUCTION_READY`.

---

## Phase status

| Phase | Status |
|---|---|
| 0 Baseline & reuse discovery | **Complete** |
| 1 Domain model & case lifecycle | **`PHASE_1_VERIFIED_WITH_LIMITATIONS`** — [R2 verdict](./phase-1-independent-review-r2/verdict.md), [scope decision](./phase-1-scope-decision.md) |
| 2 Intelligence & exposure integration | **Not started — unauthorized** (deliberate decision required) |
| 3–7 | Not started |

---

## Non-negotiable boundaries

| Boundary | Rule |
|---|---|
| INV-CUST | Remains `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION` (`6a09229` / `c25e660`) — separate track |
| Historical tracks | P0/P0.1, SEM, PASS-ADV-15, E2E-EXP, TB-REV stay **separate** |
| Hash chain | Accepted limitation: store trust boundary only — **not** an external trust anchor |
| R2-09c | Retained non-blocking observation (stale `approvalStatus` at rest); authorization fail-closed |
| Phase 2 | **Unauthorized** until a separate deliberate project decision |

---

## Documents

| Document | Role |
|---|---|
| [phase-1-scope-decision.md](./phase-1-scope-decision.md) | **Explicit pre–Phase 2 scope decision** |
| [phase-1-independent-review-r2/](./phase-1-independent-review-r2/) | Round-2 independent verdict |
| [phase-1-residual-remediation-report.md](./phase-1-residual-remediation-report.md) | Residual IND-03..09 implementation (`50cbab6`) |
| [phase-1-independent-review/](./phase-1-independent-review/) | Round-1 review (findings that drove residual work) |
| [phase-1-remediation-report.md](./phase-1-remediation-report.md) | First remediation (`1787765`) |
