# CVR-01 Phase 1 Independent Review Verdict

**Reviewed implementation:** `1787765` (`fix(cvr-01): Phase 1 remediation…`)  
**Review date:** 2026-11-30  
**Review mode:** Adversarial, review-only — no feature work; probes are evidence, not a claim of VERIFIED by test greenness alone.

---

## Explicit verdict

### PHASE 1 REMEDIATION — NOT CLEARED FOR PHASE 2

**Status string:** `PHASE_1_REMEDIATION_INDEPENDENT_REVIEW_FINDINGS_OPEN`

The original High blockers from the pre-remediation assessment are **largely closed** under adversarial re-probe. However, independent probes beyond the implementer suite opened **five residual correctness findings**. Until those are remediated (or explicitly accepted with documented severity), Phase 2 must remain gated.

This review does **not** promote CVR Phase 1 to `VERIFIED` or `VERIFIED_WITH_LIMITATIONS`.

---

## Independence note

This review was executed in the same agent session lineage that authored `1787765`. That is a **conflict of interest**. Findings below were produced by new attack probes (not a re-read of implementer tests alone), but a separate human or agent reviewer should still treat this pack as an input—not as sole authority—before clearing Phase 2.

---

## Original High blockers — re-verification

| Original finding | Independent result | Evidence |
|---|---|---|
| Failed validation → RESOLVED | **Closed** | IND-01 |
| Missing validation → RESOLVED | **Closed** | IND-01 |
| Direct `store.save` forged RESOLVED | **Closed** | IND-02 |
| Residual closure missing/stale approval | **Closed** | IND-08 |
| Symlink root/case path | **Closed** | IND-11 |
| Cross-process same-revision commit (with CAS) | **Closed** | IND-07 |
| Exposure scope belongs to another claim | **Closed** | IND-10 |
| Supersession cycle | **Closed** | IND-10 |
| Cross-case entity substitution | **Closed** | IND-14 |
| History digest binds caseId + sequence | **Closed** | IND-11 |
| Transition matrix structural edges | **Closed** | IND-12 |
| Positive RESOLVED / residual closure | **Works** | IND-15 |
| Hash chain as external trust anchor | **Correctly not claimed** — confirmed store-writer rewrite | IND-13 (limitation) |

---

## Open findings (new / residual)

| ID | Severity | Finding | Why it matters |
|---|---|---|---|
| IND-03 | **Medium** | `RESOLVED` allowed when one operation has `passed` validation and a sibling operation has **no** validation | “Successful validation exists” ≠ “case is fully validated.” Terminal RESOLVED overstates completeness. |
| IND-04 | **Medium** | `RESOLVED` allowed when latest validation for an operation is `not_run`, if an older `passed` exists | Incomplete tip state is treated as success; prerequisites under-specified. |
| IND-05 | **Medium** | `store.save` accepts a `RESOLVED` aggregate whose history **lacks `case_created` genesis** (forged single transition entry), when validations satisfy semantic checks | History reconstruction does not require genesis; lifecycle proof is forgeable at the store boundary. |
| IND-06 | **Medium** | `store.save` without `expectedRevision` permits silent overwrite of a prior save’s content (lock serializes writers but does not preserve CAS) | Service path uses CAS; raw persistence API still allows lost logical updates. Original concurrency claim is only true when callers pass `expectedRevision`. |
| IND-09 | **Medium** | Residual-risk closure does not re-bind approval to **assessment versions** after plan approval; new research assessments leave the plan `approved` and closure succeeds | Original requirement: approval bound to current plan **and relevant assessment versions**. Plan-status recheck alone is incomplete. |

None of the above are documentation-only. They affect decision or persistence correctness.

---

## Accepted limitation (not a Phase 2 blocker by itself)

| ID | Limitation |
|---|---|
| IND-13 | Hash-chained history is tamper-evident **within the CVR store trust boundary**. A writer who controls the store can rewrite entries and recompute digests. **Not** an external / administrator-proof trust anchor. Must not be described otherwise. |

---

## Historical assurance tracks (unchanged)

This review does **not** reopen or merge:

| Track | Treatment |
|---|---|
| P0 / P0.1 migration-assurance | Separate — CVR reuses path/lock helpers; does not absorb their verdict |
| PASS-ADV-15 | Separate |
| INV-CUST | Remains `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION` |
| SEM | Separate |
| E2E trust-boundary (TB-REV rounds) | Separate |

CVR Phase 1 must not claim to replace any of the above.

---

## Recommended next step

Authorize a **narrow remediation round** (not Phase 2) targeting:

1. Require every in-case operation to have a latest validation that is `passed` before `RESOLVED` (closes IND-03); treat `not_run` like incomplete (closes IND-04).  
2. Require history genesis (`case_created` as sequence 1) and reject tip/state reconstruction without it (closes IND-05).  
3. Require `expectedRevision` on every non-create `save` (closes IND-06).  
4. Either bind residual/plan approval to assessment version pins, or **explicitly document** IND-09 as deferred with severity acknowledged (prefer fix if Phase 1 claimed assessment-bound approval).

Then re-run this probe script and a fresh review-only pass.  
**Do not** start research ingestion, exposure engine, risk scoring, or response planning until a clear Phase 1 verdict is issued.

---

## Probe reproduction

```bash
git rev-parse HEAD   # expect 1787765…
npx tsx scripts/cvr-phase1-independent-review-probes.ts
```

Captured output: [probe-output.txt](./probe-output.txt)
