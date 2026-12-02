# CVR-01 Phase 1 — Explicit Scope Decision

**Decision date:** 2026-11-30  
**Status recorded:** `PHASE_1_VERIFIED_WITH_LIMITATIONS`  
**Verified implementation:** `50cbab6`  
**Review pack:** `d4e69c8` — [phase-1-independent-review-r2/verdict.md](./phase-1-independent-review-r2/verdict.md)  
**Package:** `0.1.0` (unchanged)

This document separates **technical verification** from **Phase 2 authorization**.  
Phase 1 verification is complete with limitations. **Phase 2 is not authorized by this decision.**

---

## 1. Decision summary

| Item | Decision |
|---|---|
| Phase 1 technical verification | **Accepted** as `PHASE_1_VERIFIED_WITH_LIMITATIONS` at `50cbab6` |
| Five residual findings (IND-03..06, IND-09) | **Closed** — independently verified; **do not reopen** unless regression probes fail |
| Prior High regressions | **Remain closed** |
| Phase 2 (intelligence & exposure integration) | **Not started. Not authorized.** Requires a later deliberate project decision |
| Production readiness | **Not claimed** |

---

## 2. Accepted hash-chain trust boundary

**Accepted for Phase 1 and carried forward as a standing limitation:**

CVR decision history is hash-chained and tamper-evident **within the CVR store trust boundary**. A writer who can rewrite the complete store can recompute digests and forge a consistent chain.

This is **not**:

- an external trust anchor  
- an administrator-proof integrity mechanism  
- a replacement for PASS-ADV-15, INV-CUST, or other evidence/custody controls  

Operators and later phases must describe the chain only as store-local consistency. Probe confirmation: R2-13 / IND-13.

---

## 3. Retained observation — R2-09c (non-blocking)

**ID:** R2-09c  
**Class:** Documented, non-blocking observation — **follow-up tracked; does not reopen closed findings**

**Observation:** A raw `store.save` forgery can persist `approvalStatus=approved` while assessment version sets have diverged, without flipping the displayed status.

**Enforcement:** Residual-risk acceptance and `CLOSED_WITH_RESIDUAL_RISK` still **fail closed** via live `PlanApprovalBinding` checks. Old approvals cannot authorize a changed response through those paths.

**Why retain:** Displayed approval state must not mislead operators even when authorization correctly rejects the forged state.

**Follow-up (optional hardening — not Phase 2 scope):** Reject stale approved bindings inside `assertAggregateInvariants` for all states (or equivalent), so at-rest `approvalStatus` cannot diverge from live binding currency.

**Do not** treat R2-09c as grounds to reopen IND-03, IND-04, IND-05, IND-06, or IND-09.

---

## 4. Historical assurance tracks — preserved as independent

The following remain **separate** assurance tracks. CVR Phase 1 verification does **not** promote, merge, replace, or silently absorb their verdicts:

| Track | Standing |
|---|---|
| Migration-assurance P0 / P0.1 | Separate |
| PASS-ADV-15 | Separate |
| INV-CUST | Store IR **`PASS_WITH_LIMITATIONS`** (`6a09229` / `c25e660`; tip disposition `docs/assurance/inventory-custody/independent-review.md`) — CVR still must not elevate to unqualified VERIFIED / A1 complete |
| SEM | Separate |
| E2E trust-boundary / TB-REV rounds | Separate (incl. any `VERIFIED_WITH_LIMITATIONS` on those tracks) |

Case `assuranceBoundaryNotes` must continue to echo INV-CUST / E2E boundaries without elevating them.

---

## 5. Phase 2 authorization rule

**Verification ≠ authorization.**

Phase 2 (intelligence & exposure integration) may begin **only** when a deliberate project decision explicitly authorizes it — for example a dated scope decision that names Phase 2 and the authorized commit baseline.

Until that decision exists:

- No research ingestion / exposure-engine / risk-scoring / response-planning feature work under CVR-01 Phase 2  
- No assumption that Phase 1 clear implies Phase 2 go-ahead  
- Prefer confirming Round-2 review with a different reviewer if available, but that confirmation is advisory to authorization — it does not by itself start Phase 2  

---

## 6. Sign-off record

| Field | Value |
|---|---|
| Phase 1 verdict accepted | `PHASE_1_VERIFIED_WITH_LIMITATIONS` @ `50cbab6` |
| Hash-chain limitation accepted | Yes (store trust boundary only) |
| R2-09c retained for follow-up | Yes (non-blocking) |
| Historical tracks preserved independent | Yes |
| Phase 2 authorized | **No** |

When Phase 2 is authorized, record a new decision document (or an amendment section) with date, authorizer, and baseline commit — do not amend this file to imply Phase 2 was approved on 2026-11-30.
