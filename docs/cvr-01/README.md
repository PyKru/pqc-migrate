# CVR-01 — End-to-End Cryptographic Vulnerability Response

**Milestone:** CVR-01  
**Package:** `0.1.0` (preserve)  
**Branch:** `main`  
**Current phase:** **Phase 1 residual remediation complete** — `PHASE_1_RESIDUAL_REMEDIATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`  

Phase 2 remains **gated** pending a **separate** independent review-only pass (preferably a different reviewer).  
**Not** `VERIFIED`. **Not** `PRODUCTION_READY`.

---

## Phase status

| Phase | Status |
|---|---|
| 0 Baseline & reuse discovery | **Complete** — [phase-0-baseline.md](./phase-0-baseline.md), [architecture-reuse-map.md](./architecture-reuse-map.md) |
| 1 Domain model & case lifecycle | **Residual remediation complete — ready for independent verification** — [phase-1-residual-remediation-report.md](./phase-1-residual-remediation-report.md) |
| 2 Intelligence & exposure integration | **Not started** (Phase 1 not cleared) |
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
| Hash chain | Tamper-evident within CVR store trust boundary only — **not** an external / admin-proof trust anchor |
| Uncertainty | System must correctly return `UNKNOWN` / `REQUIRES_EXPERT_REVIEW` |
| Synthetic scenarios | Fictional / explicitly synthetic — rumors ≠ confirmed findings |

---

## Phase 1 module

| Path | Role |
|---|---|
| `cvr/` | Durable domain + case lifecycle |
| `npm run test:cvr:phase1` | Phase 1 domain + adversarial + residual tests |
| `npx tsx scripts/cvr-phase1-independent-review-probes.ts` | Independent attack probes |

---

## Documents

| Document | Role |
|---|---|
| [phase-0-baseline.md](./phase-0-baseline.md) | Baseline commit, tests, coding gate |
| [architecture-reuse-map.md](./architecture-reuse-map.md) | Subsystem reuse map |
| [domain-model.md](./domain-model.md) | Phase 1 entities & identity |
| [case-state-machine.md](./case-state-machine.md) | Transitions & semantic prerequisites |
| [phase-1-implementation-report.md](./phase-1-implementation-report.md) | Original Phase 1 delivery (`85eb1cf`) |
| [phase-1-remediation-report.md](./phase-1-remediation-report.md) | First remediation (`1787765`) |
| [phase-1-independent-review/](./phase-1-independent-review/) | Review of `1787765` (findings open) |
| [phase-1-residual-remediation-report.md](./phase-1-residual-remediation-report.md) | **Residual IND-03..06, IND-09 closure** |
| [phase-1-review/](./phase-1-review/) | Pre-remediation review pack |
