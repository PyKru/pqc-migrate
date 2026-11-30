# P0 Independent Reverification — Adversarial Test Matrix

**HEAD:** `ab2494b` · **Prior:** `c0cf57b` · **Package:** `0.1.0`  
**Harness:** disposable `/tmp` scripts (`pqc-p0-reverification-experiments.mts`, `pqc-p0-cont.mts`) + existing vitest suites.  
**Legend:** Pass = property held · Fail = property broken · Info = documented limit · Blocked = not executed

---

## A — Path containment

| ID | Attack | Expected | Observed | Result |
|----|--------|----------|----------|--------|
| A-01 | `runId=../escape` | Reject | `AssurancePathError` | Pass |
| A-02 | Absolute `/abs` | Reject | Rejected | Pass |
| A-03 | `..\escape` / `a\b` | Reject | Rejected | Pass |
| A-04 | `a/b` separators | Reject | Rejected | Pass |
| A-05 | Empty / `.` / `..` / `....` | Reject | Rejected | Pass |
| A-06 | `foo..bar` | Reject (`..` substring) | Rejected | Pass |
| A-07 | `%2e%2e` encoded | Reject or literal-safe | Rejected (regex; `%` illegal) | Pass |
| A-08 | NUL `\0` | Reject | Rejected | Pass |
| A-09 | Length >128 | Reject | Rejected | Pass |
| A-10 | `run:id` colon | Reject | Rejected | Pass |
| A-11 | Pre-placed symlink at `root/<safeId>` → outside | Refuse / stay in root | Writes `private/` into evil target | **Fail (High ADV-P0-001)** |
| A-12 | `storePath` argument is symlink outside | Refuse or document | Migration wrote into link target | **Fail (High)** |
| A-13 | Unicode NFKC collisions | Reject unsafe | Not specially tested beyond charset whitelist | Info — charset whitelist bounds risk |
| A-14 | Store-root replacement mid-op | Detect | Not tested (requires privileged remount) | **Blocked** — needs privileged FS harness |
| A-15 | TOCTOU symlink replace after validate | Detect | No re-check after resolve; race possible in principle | Info / related to A-11 |

**Containment mechanism:** `path.resolve` + `path.relative` prefix check. **Not** `realpath`. Symlinks not resolved safely.

---

## B — Trust key

| ID | Attack | Expected | Observed | Result |
|----|--------|----------|----------|--------|
| B-01 | Replace key + resign honest evidence | Document acceptance or detect | `verification_true` — new anchor | Info / Medium ADV-P0-002 |
| B-02 | Malformed base64 key `@@@` | Reject | MAC mismatch | Pass |
| B-03 | Delete `trust.key` | Reject | `trust.key missing` | Pass |
| B-04 | Truncated / short key | Reject if <32 after decode | Covered by ensureTrustKey regen on write; verify fails if receipt signed under other key | Pass |
| B-05 | Empty key file | Reject | Fail authenticity | Pass (via missing usable key / MAC) |
| B-06 | chmod `0644` | Prefer detect / document | Still verifies; no mode check | Info |
| B-07 | Symlink `trust.key` → alternate | Detect or fail without resign | Stale receipt fails; resign succeeds | Info / ADV-P0-002 |
| B-08 | Cross-store key copy + resign | Document | Verifies under foreign key | Info / ADV-P0-002 |
| B-09 | Race two workers creating key | One key wins | Not stress-tested | **Blocked** — need multi-process race harness |
| B-10 | Restart with persisted key | Stable verify | Existing suites + experiments pass | Pass |

---

## C — HMAC receipts

| ID | Attack | Expected | Observed | Result |
|----|--------|----------|----------|--------|
| C-01 | Modify negotiated alg without re-HMAC | Reject | MAC mismatch | Pass |
| C-02 | Flip MAC bytes | Reject | MAC mismatch | Pass |
| C-03 | Cross-op receipt (+ key) into other store | Reject | `contentSha256` mismatch | Pass |
| C-04 | Stale receipt after resume | Reject | contentSha256 mismatch | Pass |
| C-05 | Remove receipt | Reject | Missing authenticity | Pass (suite + forge path) |
| C-06 | Extra / reorder JSON fields in receipt | MAC over binding string only | Unexpected fields ignored if required fields intact | Info |
| C-07 | Change status / checkpointId without re-HMAC | Reject | MAC mismatch (binding includes them) | Pass (by construction + suite) |
| C-08 | Forge complete store without private/ | Reject | Rejected | Pass — closes ADV-002 |

**Authenticated fields:** `operationId|runId|contentSha256|policyFingerprint|requested|negotiated|providerId|keyringPublicFingerprint|checkpointId|status`.

**Not authenticated explicitly:** timestamps, schema/package version, provider version, result text, stage (vs status), durable-commit body (checked separately via hashes).

---

## D — Receipt replay

| ID | Attack | Expected | Observed | Result |
|----|--------|----------|----------|--------|
| D-01 | Replay receipt after evidence mutation | Reject | contentSha256 mismatch | Pass |
| D-02 | Replay across operations | Reject | operationId / content mismatch | Pass |
| D-03 | Replay after rollback | Reject if content changed | Not separately scripted; binding includes status+content | Info — covered by binding design |
| D-04 | Valid receipt + RSA evidence rewrite | Policy reject even if resigned | Independent policy reject | Pass |

---

## E — Policy verification

| ID | Attack | Expected | Observed | Result |
|----|--------|----------|----------|--------|
| E-01 | Approved PQ migration | verification_true | Pass | Pass |
| E-02 | Approved hybrid-dual | verification_true | Pass | Pass |
| E-03 | Policy → RSA rewrite (stale receipt) | Reject | Reject | Pass |
| E-04 | Policy → RSA + re-HMAC + new key | Reject | `Refusing downgrade … RSA` | Pass — closes ADV-003 |
| E-05 | Empty negotiated algorithm | Fail closed | Reject | Pass |
| E-06 | Missing policy pins / empty policy | Fail closed | Reject / binding fail | Pass |
| E-07 | Unknown / weaker policy version | Fail closed | Live `createDefaultPolicy` + negotiation | Pass (suite + independentVerifyPolicy) |
| E-08 | Forged receipt cannot authorize RSA | Reject | Pass | Pass |
| E-09 | Verify after runner exited | Independent | Process-independent verify works | Pass |
| E-10 | Classical-only rewrite | Reject | Same path as RSA ban | Pass |

---

## F — Durable commit / recovery

| ID | Attack | Expected | Observed | Result |
|----|--------|----------|----------|--------|
| F-01 | Completed run has commit | ok | hashes match | Pass |
| F-02 | Delete commit on completed | Reject verify | `durable-commit.json missing` | Pass |
| F-03 | Mutate evidence; leave stale commit | Reject | hash mismatch | Pass |
| F-04 | Crash mid-stage; resume without commit | Resume completes; final commit written | Pass | Pass |
| F-05 | Torn/truncated commit JSON | Fail closed | **Uncaught SyntaxError** | **Fail (Medium ADV-P0-003)** |
| F-06 | Marker from another operation | Reject / mismatch | Hashes/op fields checked indirectly via evidence binding | Pass partial |
| F-07 | Process kill before first write | No false complete | Existing crash-worker suite | Pass (suite) |
| F-08 | Kill after files, before commit | Incomplete not accepted | Missing commit → verify false | Pass |
| F-09 | Repeated crash during recovery | Idempotent resume | Suite + resume experiment | Pass |
| F-10 | OS/power-loss fsync guarantees | Document limits | Not proven on this harness | **Blocked** — process-crash only |
| F-11 | Rollback path | Consistent evidence | Existing CR suites | Pass |

---

## G — Locking / skipLock

| ID | Attack | Expected | Observed | Result |
|----|--------|----------|----------|--------|
| G-01 | Second worker while lock held | lockError | lockError | Pass |
| G-02 | `skipLock: true` without env | Throw | Throw | Pass — closes ADV-004 |
| G-03 | `skipLock` + `PQC_ASSURANCE_ALLOW_SKIP_LOCK=1` | Allowed (test) | Completes | Info (trusted-test boundary) |
| G-04 | Resume `skipLock` without env | Throw | Throw | Pass |
| G-05 | Stale lock dead PID | Reclaim | Acquired | Pass |
| G-06 | Forge lock with dead PID | Same as reclaim (advisory) | Succeeds | Accepted limitation ADV-005 |
| G-07 | PID reuse stickiness | Document | Prior ADV-009; not re-raced | Info |
| G-08 | Concurrent resume+rollback | Serialized by lock | Suite coverage | Pass |
| G-09 | Env-only without `skipLock` flag | No bypass | Gate requires both | Pass (code inspection) |

---

## Suite reproduction (non-adversarial harness)

| Command | Exit | Count |
|---------|------|-------|
| `npm run test:assurance` | 0 | 12 |
| `npm run test:assurance:adversarial` | 0 | 18 |
| `npm run test:assurance:p0` | 0 | 7 |
| `npm test` | 0 | 224 |

---

## Coverage gaps explicitly marked

1. Privileged remount / store-root replacement mid-operation.
2. Multi-process trust-key initialization race.
3. Power-loss / `fsync` durability (process-crash only demonstrated).
4. Full Unicode homoglyph catalog beyond charset whitelist.
