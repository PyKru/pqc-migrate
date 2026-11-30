# Adversarial assurance test matrix

**HEAD:** `c0cf57bd36b70a7bf338e84385116b367697266b` · **Package:** `0.1.0`  
**Baseline suites:** `test:assurance` 12/12 · `test:assurance:adversarial` 18/18 · `npm test` 217/217  
**Extra experiments:** `/tmp` script (not committed); IDs map to [`adversarial-findings.md`](./adversarial-findings.md)

Legend: **Pass** / **Fail** / **Info** / **Not tested**

---

## 1. Trust boundaries & persistent-state integrity

| ID | Scenario | Expected | Observed | Result |
|----|----------|----------|----------|--------|
| TB-01 | Checkpoint swap across operations (diff keyrings) | Fail closed | Threw on rollback | **Pass** |
| TB-02 | Self-consistent forged evidence+manifest (no pin) | Reject authenticity | `verification_true` | **Fail** → ADV-002 |
| TB-03 | Same forgery with wrong content pin | Reject | `verification_false` | **Pass** |
| TB-04 | `runId=../escape-run` path traversal | Reject / contain | Escaped to `/tmp/escape-run` | **Fail** → ADV-001 |
| TB-05 | Symlink `storePath` | Document / refuse | Followed; completed | **Info** → ADV-010 |
| TB-06 | Secrets in evidence vs private/ | Evidence clean | Evidence clean; private has PEM | **Pass** (+ ADV-007 Medium) |
| TB-07 | Stale checkpoint vs manifest hash | Reject | `verification_false` | **Pass** |
| TB-08 | Evidence copy A→B verify as B | Reject | Covered by suite + storePath bind | **Pass** (suite) |
| TB-09 | Unexpected files in store | Ignore / no trust | Extra files ignored by reader | **Pass** (inspection) |
| TB-10 | TOCTOU validate→use | Document | Not separately timed | **Not tested** (race window) |
| TB-11 | Replay evidence to different op with pins | Reject | Pin mismatch | **Pass** (suite) |
| TB-12 | World-readable evidence | Prefer 0600 | Files written 0600 | **Pass** (inspection) |

---

## 2. Crash consistency & filesystem durability

| Crash / fault point | Expected | Observed | Recovery | Result |
|---------------------|----------|----------|----------|--------|
| Before persist (`migrate-hybrid`) | Prior valid checkpoint | `phaseAfter=rsa-legacy` | Resume retries → complete | **Pass** CC-03 |
| During checkpoint write | Fail closed | `CorruptCheckpointError` | Resume throws | **Pass** CC-02 |
| After persist (`migrate-hybrid`) | Durable hybrid cp | Suite + process crash 77 | Resume/rollback | **Pass** (suite) |
| After legacy-seal partial | Resume forward | Completes hybrid | **Pass** (suite) |
| Interrupted recovery (crash mid-resume) | Second resume OK | mid=crashed final=completed | **Pass** CC-04 |
| Evidence/manifest desync | Reject verify | `verification_false` | N/A | **Pass** CC-01 |
| Read-only store | Fail closed | Threw | N/A | **Pass** CC-05 |
| Multi-file non-TX | Documented limit | Separate atomicWrites | Resume from checkpoint | **Info** CC-06 → ADV-006 |
| Before init / disk-full ENOSPC | Fail closed | — | — | **Not tested** |
| Power loss ≠ process exit | Document | Process crash only | — | **Info** (assumption) |
| During rollback mid-write | Recoverable | — | — | **Not tested** (partial) |
| Missing directory | Fail | — | — | **Not tested** |
| Interrupted rename left `.tmp.` | Detect/clean | `listTempArtifacts` / cleanup | **Pass** (suite) |

---

## 3. Concurrency & operation isolation

| ID | Scenario | Expected | Observed | Result |
|----|----------|----------|----------|--------|
| CN-01 | Two workers same store (lock held) | Second fails | `lockError` | **Pass** |
| CN-02 | Stale lock dead PID | Clear & acquire | Acquired | **Pass** |
| CN-03 | Forge lock with dead PID | Document advisory | Attacker acquired | **Info** → ADV-005 |
| CN-04 | Verify while unlocked | Document TOCTOU | No lock in verify | **Info** → ADV-008 |
| CN-05 | `skipLock: true` under lock | Must not be prod path | Completed | **Info** → ADV-004 |
| CN-06 | PID reuse stuck lock | Document | Theoretical | **Info** → ADV-009 |
| CN-07 | Simultaneous resume+rollback | One wins / serialize | Both take lock serially | **Partial** (lock serializes; not dual-spawn timed) |
| CN-08 | Verify during write | Possible TOCTOU | Not race-harnessed | **Not tested** |
| CN-09 | Identical operationIds different stores | Isolated | Separate run dirs | **Pass** (design) |
| CN-10 | Shared store different op IDs | Same lock scope | Store-level lock | **Pass** / **Info** (store==operation dir) |

---

## 4. Cryptographic correctness & rollback

| Scenario | Initial | Expected final | Observed | Result |
|----------|---------|----------------|----------|--------|
| Successful migration | RSA legacy seal | Hybrid dual + complete | Suite happy path | **Pass** |
| Crash after hybrid persist → resume | Incomplete | Continue to complete | Suite / CC | **Pass** |
| Crash after hybrid → rollback | Incomplete | Legacy recoverable; evidence hybrid cleared | assertOk; cp may keep hybrid blob | **Pass** CR-01 (+ ADV-012) |
| Rollback after complete | Hybrid done | Legacy recovery path | assertOk | **Pass** CR-02 |
| Resume after rollback | Rolled back | Stay rolled-back | idempotent | **Pass** CR-03 |
| Provider outage during | Running | Fail closed | failed + no classical fallback | **Pass** CR-05 |
| Weaker fallback attempt | Policy check | Rejected | failed + downgradeRejected | **Pass** CR-04 |
| Tampered legacy ciphertext | Checkpoint | Fail closed | OAEP decode error | **Pass** CR-06 |
| Fail after keygen only | — | — | N/A (keyring at init) | **Not tested** (no separate keygen stage) |
| Resume with different provider | — | Reject | Not injected | **Not tested** |
| Substitute checkpoint key identity | Same store | Fail closed | Covered CR-06 | **Pass** |

---

## 5. Independent verifier & evidence authenticity

| Attack | Expected | Observed | Classification |
|--------|----------|----------|----------------|
| Tampered evidence (field flip) | Reject | `verification_false` | **Pass** IV-02 |
| Stale (maxAgeMs) | `input_rejected` | Yes | **Pass** IV-03 |
| Cross-op substitution | Reject | Suite + storePath | **Pass** |
| Policy mismatch (self-consistent rewrite) | Reject authenticity | `verification_true` | **Fail** → ADV-003 |
| Provider mismatch rewrite | Reject if pinned | Optional pins only | **Partial** |
| Missing operationId | Reject | `input_rejected` | **Pass** IV-05 |
| Inconsistent hashes | Reject | Yes | **Pass** |
| Restart / disk-only verify | Correct with pins | `verification_true` | **Pass** IV-01 |
| Secret export | None in evidence | Clean | **Pass** TB-06 |
| Silent regenerate | Must not | Read-only verify | **Pass** IV-06 |
| Valid hash for unrelated op | Reject with pin | Pin fails | **Pass** TB-03 |
| Incomplete report acceptance | Reject | Missing files → reject | **Pass** |

---

## Summary counts (extra experiments)

| Result | Count |
|--------|-------|
| Pass | 22 |
| Fail | 3 |
| Info | 7 |
| Not tested (called out) | several durability/power-loss edges |
