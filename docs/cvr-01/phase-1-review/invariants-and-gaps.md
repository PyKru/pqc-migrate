# Phase 1 invariants and known gaps (implementer self-assessment)

**Not an independent review.** Intended to accelerate adversarial review of `85eb1cf`.

---

## 1. Hash-chain integrity

### What the code does today

- Each `DecisionHistoryEntry` stores `payloadDigest`, `prevEntryDigest`, and `entryDigest`.
- `verifyHistoryChain` checks: sequential `prevEntryDigest` linkage, recomputed `entryDigest`, recomputed `payloadDigest`.
- `CvrCaseStore.load` / `save` refuse aggregates whose history chain fails verification.
- `manifest.aggregateDigest` covers the whole aggregate (including history).

### Gaps / honesty

| Question | Current answer |
|---|---|
| Detect deletion / reorder / insert / modify of events? | **Yes**, for a reader who trusts the on-disk aggregate digest + chain verification — broken linkage or payload changes fail load. |
| Can an attacker with write access rewrite the entire chain and recompute hashes? | **Yes.** There is **no** independently protected checkpoint, HMAC key, or external trust anchor for history. Store-writer = full rewrite capability. |
| Event sequence numbers bound into each hash? | **No** explicit sequence number field in `entryDigest`. Order is implied by array position + `prevEntryDigest` only. |
| `caseId` bound into each `entryDigest`? | **`caseId` is stored on the entry but is not included in the `entryDigest` preimage** (`history.ts`). Cross-binding into the digest is a remediation candidate. |
| Replaces PASS-ADV-15 / INV-CUST? | **No by design** — and must not be treated as such. |

---

## 2. Filesystem persistence

### What exists

- Atomic write: temp `O_EXCL` (+ `O_NOFOLLOW` on non-Windows) → fsync → rename.
- Optimistic concurrency via `manifest.revision`.
- Corrupt JSON / digest mismatch / history break → `CORRUPT_STORE`.
- Restart: reload re-verifies digests.

### Gaps vs P0/P0.1 bar

| Concern | Status |
|---|---|
| Symlink / path traversal of `rootDir` / case paths | **Weaker than migration-assurance P0.1.** Store does not reuse `assertRealDirectory` / contained-path helpers; trusts constructor `rootDir`. |
| Interrupted write mid-rename | Temp+rename pattern; torn final file would fail JSON/digest on load — not exhaustively crash-injected in Phase 1 tests. |
| File locking (flock) | **No** exclusive lock beyond revision token — two processes can race; one loses with `CONCURRENT_UPDATE` if both read same revision first… actually both can read same revision then both try save — one succeeds, second fails. No OS lock. |
| Duplicate disclosure idempotency | Content-digest dedupe within case — covered by tests. |
| Direct `store.save` API | **Bypasses** `CaseService` transition checks if caller mutates aggregate.state manually — see §3. |

---

## 3. State-machine enforcement

### Covered by tests today

- Happy path to `RESOLVED` only via `VALIDATION_PENDING`.
- Reject `INGESTED` → `RESOLVED`.
- Documented that `IN_PROGRESS` → `RESOLVED` is disallowed.

### Gaps reviewers should probe

| Scenario | Current behavior |
|---|---|
| Exhaustive matrix of every from→to | **Not** fully enumerated in tests — only samples + `canTransition` helpers. |
| `CLOSED_WITH_RESIDUAL_RISK` without approval | Reachable from `VALIDATION_PENDING` / `PARTIALLY_RESOLVED`. Those states normally require having passed `APPROVED` earlier, but **transition() does not re-check that an approved plan still exists**. |
| Reopen after closure | `RESOLVED` / `CLOSED_WITH_RESIDUAL_RISK` → `REASSESSMENT_REQUIRED` only — intentional. |
| Failed validation → `RESOLVED` | **Possible via `transition(caseId, "RESOLVED")`.** Service does **not** consult `ValidationResult.outcome`. Domain allows the state edge; semantic gating on failed validation is **missing**. |
| Bypass via direct persistence | `CvrCaseStore.save(aggregate)` will persist a hand-crafted `state: "RESOLVED"` if digests/history are consistent — **service is not a mandatory kernel**. |
| Old assessment overwrite newer | Same `assessmentId` rejected (`DUPLICATE_ENTITY`). New versions must be monotonic per claim. Prior versions remain. Cycles via mutual supersession **not** explicitly cycle-checked. |

---

## 4. Identity and relationship integrity

### Strengths

- Prefixed IDs; deterministic seeds for tests; no silent regeneration of existing map keys.
- Missing parent relationships rejected.
- Cross-case helper `assertEntityBelongsToCase` / `CROSS_CASE_ISOLATION`.
- Operation binding checks disclosure/claim/exposure/plan/recommendation membership.
- Validation asset must match operation asset.
- Concurrent revision mismatch detected.

### Gaps

| Concern | Status |
|---|---|
| Supersession cycles | Not graph-checked (A supersedes B supersedes A). |
| Exposure referencing wrong claim’s scope | `findingScopeId` must exist in case scopes, but **not** proven to belong to the same `claimId`. |
| History loss on concurrent update | Loser gets `CONCURRENT_UPDATE`; winner’s history kept — caller must reload/retry (not auto-merge). |
| Foreign `caseId` on entity bodies | Service overwrites/sets `caseId` on add_*; foreign IDs in *references* checked; payload smuggling of another case’s entity IDs as opaque strings in rationale fields is not prevented (expected). |

---

## 5. Historical assurance separation

| Track | CVR Phase 1 relationship |
|---|---|
| PASS-ADV-15 | **Not replaced.** Exposures/validations only hold `integrityVerificationReferences` strings. |
| INV-CUST | **Not replaced / not promoted.** Still `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`. Case notes echo this. |
| Migration-assurance binding | **Not replaced.** `assuranceRunReference` is a string reference only; no executor. |
| E2E TB-REV | **Not replaced.** Boundary notes on each case. |
| CVR hash chain | Case-decision history integrity **within the CVR store trust boundary** only. |

---

## Suggested remediation themes (for after review — not executed here)

1. Bind `caseId` (+ optional sequence) into `entryDigest` preimage.  
2. Document or add external/store-root trust-anchor / HMAC option — without claiming admin-proof storage.  
3. Gate `RESOLVED` / `CLOSED_WITH_RESIDUAL_RISK` on validation outcomes + approval freshness inside `CaseService`.  
4. Seal mutations behind service-only API or verify state transitions on `save`.  
5. Align path containment with P0.1 helpers.  
6. Expand transition matrix + bypass tests.  
7. Scope↔claim consistency and supersession cycle checks.

Phase 2 should stay gated until the reviewer decides which of these are Phase 1 blockers vs later hardening.
