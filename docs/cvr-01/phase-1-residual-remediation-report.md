# CVR-01 Phase 1 Residual Remediation Report

**Status:** `PHASE_1_RESIDUAL_REMEDIATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`  
**Bases on:** independent review of `1787765` (`PHASE_1_REMEDIATION_INDEPENDENT_REVIEW_FINDINGS_OPEN`)  
**Not** independently verified. **Not** Phase 2 authorized.  
**Package:** `0.1.0` (unchanged)

Narrow track only — closes IND-03, IND-04, IND-05, IND-06, IND-09. Does not reopen prior High closures unless a regression probe fails.

---

## Fixes

| ID | Fix |
|---|---|
| IND-03 | `RESOLVED` requires **every** case-bound operation to have a latest `ValidationResult` with `outcome=passed` |
| IND-04 | Latest tip must be `passed` — `not_run` / `failed` / `inconclusive` / missing all block |
| IND-05 | History must begin with `case_created` at sequence 1; `payload.caseId` must bind case identity; duplicate genesis rejected |
| IND-06 | `CvrCaseStore.save` **requires** `expectedRevision` (0 create / current update) under exclusive lock + CAS |
| IND-09 | `PlanApprovalBinding` snapshots planVersion + research/exposure/risk/recommendation IDs at approval; new assessments invalidate; residual acceptance and `CLOSED_WITH_RESIDUAL_RISK` require matching live binding |

---

## Preserved limitation

Hash-chained history remains tamper-evident **within the store trust boundary only**. A writer who rewrites the complete store can recompute digests. Not an external trust anchor.

---

## Evidence

```bash
npx vitest run tests/unit/cvr/          # 34 tests
npx tsx scripts/cvr-phase1-independent-review-probes.ts
# expect: openIds=[] ; IND-03..06, IND-09 BLOCKED; IND-13 LIMITATION
```

---

## Next gate

**Different reviewer**, review-only pass preferred (same-agent COI was disclosed on the prior review).  
Phase 2 stays gated until that pass returns an explicit clear verdict.
