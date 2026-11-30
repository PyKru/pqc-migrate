# TB-REV Remediation Final Report

**Implementation status:** `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`

Independent reverification is **pending**. This report documents implementer closure of TB-REV-01 / TB-REV-02 / TB-REV-03 only. It does not upgrade or replace the historical independent verdict `READY_AFTER_REMEDIATION` in `final-verdict.md`.

Package version preserved: **`0.1.0`**

## 1. Baseline commit and environment

| Item | Value |
|---|---|
| Starting tip (review pack) | `c5021b3` (`docs(assurance): independent trust-boundary reverification READY_AFTER_REMEDIATION`) |
| Reported integration ancestor | `79e3a1a` (present in history; not assumed HEAD) |
| Node | `v22.23.4` |
| npm | `10.9.9` |
| Package | `pqc-migrate@0.1.0` |
| Date (UTC) | `2026-11-30` |

Pre-change full suite at tip was not re-asserted as 336/336; post-remediation full suite is recorded below as executed.

## 2. Reproduction of all three bypasses

Prior to remediation (documented in independent probe / `findings.md`):

| ID | Bypass | Reproduction |
|---|---|---|
| TB-REV-01 | Forged `status: "INTACT"` → CONFIRMED | REV-INT-04 (historical FAIL class) |
| TB-REV-02 | Strip `discoverySources` / `collectorId` → skip integrity | REV-INT-05 |
| TB-REV-03 | `requireSubjectBinding: false` skips expected* IDs | REV-BIND-04 |

Post-remediation: same attacks FAIL CLOSED (probe marks PASS for closed cases). See §6–§9.

## 3. TB-REV-01 — root cause and implementation

**Root cause:** Caller-supplied integrity `status` trusted.

**Fix:** Assessment-time `createVerifiedArtifactSnapshotSync` re-hash against inventory digest; ignore caller status (`intelligence/evidence-trust.ts`, `verified-snapshot.ts`). Details: `tb-rev-01-remediation.md`.

## 4. TB-REV-02 — root cause and implementation

**Root cause:** Integrity gate keyed on stripable asset markers.

**Fix:** `requiresArtifactIntegrity` keys off match `PARSED_FROM_TELEMETRY` / evidence class as well as markers. Details: `tb-rev-02-remediation.md`.

## 5. TB-REV-03 — root cause and implementation

**Root cause:** Optional `requireSubjectBinding: false` skipped subject checks.

**Fix:** Refuse opt-out; always enforce expected* binding (`migration/assurance/verify.ts`). Details: `tb-rev-03-remediation.md`.

## 6. Cross-track adversarial test results

Command:

```bash
npx vitest run tests/unit/intelligence/tb-rev-bypass-closure.test.ts
```

Result: **15 passed / 15** (includes forged INTACT, strip/substitute provenance, binding opt-out, resume substitution, composed attack + legitimate success path).

Also: `npm run test:e2e-exposure-trust-boundary` → **1 passed**.

## 7. Historical regression results

| Suite | Command | Result |
|---|---|---|
| E2E-EXP-01 | `npm run test:e2e-exp-01` | 10/10 passed |
| E2E-EXP-02 | `npm run test:e2e-exp-02` | 5/5 passed |
| E2E-EXP-03 | `npm run test:e2e-exp-03` | 9/9 passed |
| Cross E2E exposure | `npm run test:e2e-exposure-trust-boundary` | 1/1 passed |
| P0 assurance | `npm run test:assurance:p0` | 7/7 passed |
| P0.1 containment | `npm run test:assurance:p0-1` | 19/19 passed |
| Assurance core | `npm run test:assurance` | 12/12 passed |
| Assurance adversarial | `npx vitest run tests/integration/migration-assurance-adversarial.test.ts` | 18/18 passed |
| Passive network | `npm run test:passive-network` | 35/35 passed |
| Intelligence | `npm run test:intelligence` | 38/38 passed |

Historical assurance verdict documents were not rewritten.

## 8. Full-suite result

```bash
npm test
```

**57** test files passed; **351** tests passed; exit **0**.

## 9. Review command result

```bash
npm run review:e2e-trust-boundary
```

```text
PASS 24 / FAIL 0 / PARTIAL 1 / NOT_TESTED 0 / total 25
exit 0
```

PARTIAL remains **REV-ID-03** (NAT/LB same-SNI backend merge) — documented residual **TB-REV-04 Medium**, out of this closure scope.

This readiness check is **not** a substitute for the next independent reverification.

## 10. Commits and changed files

| Commit | Summary |
|---|---|
| `0919b78` | `fix(tb-rev-01/02): authoritative re-hash and provenance-resistant integrity gate` |
| `0e861f9` | `fix(tb-rev-03): refuse requireSubjectBinding:false on verification` |
| `7f562d8` | `test(tb-rev): adversarial bypass closure and cross-track regressions` |
| `8956e0d` | `docs(assurance): TB-REV remediation closure ready for independent verification` |
| `3c40295` | `docs(assurance): record TB-REV remediation commit SHAs in final report` |
| `8adeb51` | `docs(assurance): pin TB-REV tip SHA after push` |

Tip on `main` after push: `8adeb51`.

Primary code surfaces:

- `discovery/collectors/passive-network/verified-snapshot.ts`
- `discovery/collectors/passive-network/index.ts`
- `discovery/index.ts`
- `intelligence/evidence-trust.ts`
- `intelligence/exposure.ts`
- `intelligence/types.ts`
- `migration/assurance/verify.ts`
- `tests/unit/intelligence/tb-rev-bypass-closure.test.ts`
- `tests/unit/intelligence/evidence-trust-boundary.test.ts`
- `scripts/e2e-trust-boundary-independent-reverification.ts`
- `docs/assurance/end-to-end-exposure-decision/trust-boundary-reverification/tb-rev-*.md`

Dirty `docs/evidence/**` regen artifacts were **not** committed.

## 11. Compatibility impact

- `requireSubjectBinding: false` now returns `input_rejected` (no in-repo production callers).
- Decisive CONFIRMED for telemetry evidence now requires on-disk re-hash match to inventory digest (caller INTACT labels insufficient).
- Intact inventory + intact file may CONFIRMED without supplying integrity rows (authoritative path).

## 12. Remaining limitations

- TB-REV-04 Medium (NAT/LB same-SNI merge) open.
- Digest match ≠ authenticity (PASS-ADV-15).
- Same-privilege assessor compromise out of model.
- No claim of certification or production readiness.

## 13. Independent reverification

**Pending.** Status is implementer-complete only:

`IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`
