# CVR-01 Phase 1 Remediation Report

**Status:** `PHASE_1_REMEDIATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`  
**Not** independently verified. **Not** Phase 2 authorized.  
**Package:** `0.1.0` (unchanged)

This closes the Phase 1 review blockers from the adversarial assessment of the `85eb1cf` self-report. Scope was remediation only — no research ingestion, exposure engine, risk scoring, or response planning features.

---

## 1. P0 — Decision integrity

| Requirement | Implementation |
|---|---|
| Successful validation before `RESOLVED` | `assertStatePrerequisites`: ≥1 case-bound `ValidationResult` with `outcome=passed`; latest validation per operation must not be `failed`/`inconclusive` |
| Residual-risk closure | `acceptResidualRisk` + `CLOSED_WITH_RESIDUAL_RISK` requires `residualRiskAcceptance` bound to a **currently** `approved` plan |
| Stale approval | Superseding a plan invalidates prior approval; closure re-checks plan status |
| Store bypass | `CvrCaseStore.save` calls `assertAggregateInvariants` (state history + semantic prerequisites + relationships) |

---

## 2. P0 — Durable store safety

| Requirement | Implementation |
|---|---|
| P0.1 path containment | Reuses `prepareContainedStoreDir`, `assertRealDirectory`, `assertNotSymlink`, `assertSafeRunId`, `containedStorePath`, `openCreateNoFollowFlags` from `migration/assurance/paths.ts` |
| Cross-process commit | `acquireStoreLock` (O_EXCL lock file) around load/save + revision CAS (`expectedRevision`) |
| Crash window | Temp `O_EXCL`/`O_NOFOLLOW` → fsync → rename; leftover temps ignored; torn JSON fails closed |

---

## 3. P0 — Relationship correctness

| Requirement | Implementation |
|---|---|
| Exposure ↔ claim ↔ scope | `findingScopeId` must exist and `scope.claimId === exposure.claimId` (service + store) |
| Case isolation | Every entity `caseId` checked on save; cross-case history entries rejected |

---

## 4. P1 — History / version / transitions

| Requirement | Implementation |
|---|---|
| Digest preimage | Binds `caseId` + `sequence` + entry fields + `prevEntryDigest` |
| Sequence | Monotonic 1-based per case; verified by `verifyHistoryChain` |
| Trust anchor | Documented limitation: tamper-evident **within store trust boundary** only — whole-store rewrite still possible |
| Supersession cycles | `assertNoSupersessionCycles` on claims, disclosures, research, exposures, risks, recommendations, plans |
| Transition matrix | `CVR-P1-14` enumerates every from→to via `canTransition` / `allowedTransitions` |

---

## 5. Adversarial tests (CVR-P1-01..14)

```bash
npx vitest run tests/unit/cvr/
# or
npm run test:cvr:phase1
```

| ID | Attack | Expected |
|---|---|---|
| CVR-P1-01 | Failed validation → RESOLVED | Blocked |
| CVR-P1-02 | Missing validation → RESOLVED | Blocked |
| CVR-P1-03 | Direct `store.save` forged RESOLVED | Blocked |
| CVR-P1-04 | Residual closure missing/stale approval | Blocked |
| CVR-P1-05 | Acceptance for foreign plan | Blocked |
| CVR-P1-06 | Symlink root / case directory | Blocked |
| CVR-P1-07 | Two processes, same revision | One OK, one `CONCURRENT_UPDATE` |
| CVR-P1-08 | Exposure scope from other claim | Blocked |
| CVR-P1-09 | Cross-case entity in aggregate | Blocked |
| CVR-P1-10 | Mutual supersession cycle | Blocked |
| CVR-P1-11 | Reordered/dup/deleted/modified history | Blocked |
| CVR-P1-12 | Cross-case history substitution | Blocked |
| CVR-P1-13 | Crash leftover temp / torn file | Recoverable / fail-closed |
| CVR-P1-14 | Full transition matrix | All edges checked |

Positive controls: passed validation → `RESOLVED`; residual acceptance with current approval → `CLOSED_WITH_RESIDUAL_RISK`.

---

## 6. Remaining limitations (not claimed verified)

1. **No independent history trust anchor** — an attacker who rewrites the entire store can recompute digests. Documented, accepted for Phase 1.
2. **Windows `O_NOFOLLOW`** — same platform limitation as P0.1 assurance paths.
3. **INV-CUST / PASS-ADV-15 / SEM / E2E TB-REV** — unchanged separate tracks; CVR does not promote or merge their verdicts.
4. **No auto-merge** on concurrent update — loser must reload/retry (by design).

---

## 7. Historical regressions

Phase 1 remediation does not modify INV-CUST, migration-assurance P0/P0.1 semantics, or E2E trust-boundary modules beyond **reusing** path/lock helpers. Run historical suites separately before Phase 2.

---

## 8. Next gate

Independent review-only pass against this remediation.  
**Phase 2 remains gated** until that review authorizes it.  
Next status after review: either Phase 2 authorization or further remediation — not implementer self-promotion to `VERIFIED`.
