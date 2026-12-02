# P0.1 Remediation Summary

**Mission:** Close ADV-P0-001 (symlink escape) and torn durable-commit `SyntaxError`; preserve prior P0 remediations; prepare for independent reverification.  
**Package version:** `0.1.0` (unchanged)  
**Independent disposition (post-IR):** [`p0-1-independent-reverification-disposition.md`](./p0-1-independent-reverification-disposition.md) — store IR **PASS_WITH_LIMITATIONS** (reviewed tip `1c4012e`). Tip honesty land does **not** self-approve production readiness.

---

## Findings closed

| Finding | Implementation | Independent review |
|---------|----------------|--------------------|
| ADV-P0-001 symlink escape | **Remediated in code** + adversarial regressions | **Verified closed** (PASS_WITH_LIMITATIONS) |
| Torn durable-commit SyntaxError | **Remediated in code** + fail-closed structured errors | **Verified closed** (PASS_WITH_LIMITATIONS) |
| Prior ADV-001 string traversal / ADV-002 / ADV-003 | **Preserved** (suites green) | **Still closed** under re-verify |

Historical note: this summary originally shipped as implementer remediation evidence awaiting IR. ASSURE-P01-IR later recorded **PASS_WITH_LIMITATIONS** in the Project store; tip milestone / Bench v4 gate language now mirrors that disposition (limitations retained).

---

## Code changes

| Area | Files |
|------|-------|
| Containment | `paths.ts` (rewrite), `store.ts`, `run.ts`, `lock.ts`, `trust.ts`, `verify.ts` |
| Durable commit | `commit.ts` (strict parse, error codes, symlink/ref checks) |
| Tests | `tests/integration/migration-assurance-p0-1-containment.test.ts` |
| Scripts | `package.json` → `test:assurance:p0-1` |
| Docs | `p0-1-*.md`, updated `next-assurance-milestone.md` |

No public API break intended: existing exports retained; new helpers/error `reason` / `DurableCommitError` added.

---

## Regression coverage

- 19 new P0.1 adversarial tests (escape targets asserted unmodified).
- Prior p0 (7), adversarial (18), assurance (12) unchanged and green.
- Full suite: **243** tests (was 224 + 19).

---

## Full-suite results

| Command | Exit | Tests |
|---------|------|-------|
| `npm run test:assurance` | 0 | 12 |
| `npm run test:assurance:adversarial` | 0 | 18 |
| `npm run test:assurance:p0` | 0 | 7 |
| `npm run test:assurance:p0-1` | 0 | 19 |
| `npm test` | 0 | **243** |

---

## Remaining security limitations

1. **Trust-key privilege boundary** — same-UID writer of `private/` can replace HMAC anchor (documented; unchanged).
2. **Advisory PID locks** — not cryptographic / distributed.
3. **Crash consistency** — process-crash + marker; not power-loss certification.
4. **Platform** — `O_NOFOLLOW` assumed (Linux/macOS); Windows not claimed.
5. **Privileged remount / bind-mount races** — user-space cannot fully eliminate.
6. **IR-P01-01 (Low)** — raw `atomicWrite` may `mkdir` through a symlink intermediate before reject (accepted limitation; optional follow-on hardening).

---

## Independent verification instructions

For **P0.1 — Independent Filesystem Containment and Durable Recovery Reverification**:

1. Check out the remediation commit; confirm version `0.1.0`.
2. Against parent `2e72f96` / `ab2494b`, reproduce:
   - Pre-placed `runId` symlink → writes into evil (should succeed as attack on old code).
   - Symlink `storePath` → writes into evil.
   - Torn commit → uncaught `SyntaxError`.
3. On the new commit, confirm all three fail closed **and** evil directories stay empty/unmodified.
4. Inspect `paths.ts` / `atomicWrite` for re-validation before rename (not one-shot realpath).
5. Inspect `parseDurableCommit` / `verifyDurableCommit` for structured codes.
6. Re-run prior High negative tests (path string, forgery, RSA rewrite).
7. Run: `npm run test:assurance && npm run test:assurance:adversarial && npm run test:assurance:p0 && npm run test:assurance:p0-1 && npm test`
8. Do **not** declare production readiness; only independent closure of P0.1 blockers.

Historical implementer recommendation (pre-IR): **Ready for independent reverification.**  
Post-IR tip status: independently verified with limitations — see disposition doc. Implementer honesty land self-check: **NOT APPROVED**.
