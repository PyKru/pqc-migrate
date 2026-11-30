# P0.1 Adversarial Test Matrix

**HEAD (implementation):** see git after P0.1 commit  
**Suite:** `npm run test:assurance:p0-1` → `migration-assurance-p0-1-containment.test.ts`  
**Also:** assurance 12, adversarial 18, p0 7, full suite 243

Legend: **PASS** / **FAIL** / **BLOCKED** / **NOT TESTED**

---

## Filesystem containment

| Scenario | Expected | Observed | Test / notes | Result |
|----------|----------|----------|--------------|--------|
| `runId=../escape` | Reject | `AssurancePathError` | p0-1 + p0 suite | PASS |
| Absolute-path identifier | Reject | Rejected | p0-1 | PASS |
| Pre-placed operation-dir symlink | Reject; evil untouched | Rejected; empty evil | p0-1 | PASS |
| Operation symlink to outside | Reject | Same as pre-placed | p0-1 | PASS |
| Symlink as `storePath` | Reject; evil untouched | Rejected | p0-1 | PASS |
| Nested checkpoint symlink | Reject; outside unchanged | Rejected | p0-1 | PASS |
| Evidence-directory symlink | Reject storePath / components | Covered by `assertSafeStorePath` / artifact paths | p0-1 storePath + atomicWrite dest | PASS |
| Trust-key symlink | Reject | `ensureTrustKey` throws | p0-1 | PASS |
| Commit-marker symlink | Reject | `COMMIT_SYMLINK` | p0-1 | PASS |
| Temporary-file / dest symlink | Reject; outside unchanged | `atomicWrite` refuses | p0-1 | PASS |
| Symlink replacement before rename | Reject; outside unchanged | Refused | p0-1 | PASS |
| Store-root replacement mid-op | Detect/fail | Re-boundary checks; full remount race | Re-validate before write | PASS (practical); privileged remount **BLOCKED** |
| Resume via symlinked path | Reject | Throws | p0-1 | PASS |
| Rollback via symlinked path | Reject | Throws | p0-1 | PASS |

---

## Durable recovery

| Scenario | Expected | Observed | Result |
|----------|----------|----------|--------|
| Missing marker | Fail closed | `COMMIT_MISSING` | PASS |
| Empty marker | Fail closed | `COMMIT_MALFORMED` | PASS |
| Truncated / invalid JSON | Structured fail, no SyntaxError | `verification_false` | PASS |
| Invalid schema | Fail | `COMMIT_SCHEMA` | PASS |
| Wrong operation ID | Fail | `COMMIT_MISMATCH` | PASS |
| Altered file hashes / stale | Fail | `COMMIT_INTEGRITY` | PASS |
| Missing referenced file | Fail | `COMMIT_REF_MISSING` | PASS |
| Symlinked marker | Fail | `COMMIT_SYMLINK` | PASS |
| Crash then resume | Complete + commit ok | Idempotent resume | PASS |
| Repeated resume | Idempotent | `idempotent: true` | PASS |
| Rollback crypto | Actual decrypt check | `cryptoAssertion.ok` | PASS |
| Interrupted marker write | Fail closed | Torn JSON case | PASS |
| OS power-loss fsync proof | — | Not in harness | **BLOCKED** |
| Multi-process key init race | — | Not in this suite | **NOT TESTED** |

---

## Prior P0 regressions (must stay green)

| Scenario | Suite | Result |
|----------|-------|--------|
| Path string traversal | p0 / p0-1 | PASS |
| Forgery without receipt | p0 / p0-1 | PASS |
| Policy RSA rewrite | p0 | PASS |
| skipLock without env | p0 / p0-1 | PASS |
| Cryptographic rollback | assurance / adversarial / p0-1 | PASS |

---

## Full suite

| Command | Count | Result |
|---------|-------|--------|
| `test:assurance` | 12 | PASS |
| `test:assurance:adversarial` | 18 | PASS |
| `test:assurance:p0` | 7 | PASS |
| `test:assurance:p0-1` | 19 | PASS |
| `npm test` | **243** | PASS |
