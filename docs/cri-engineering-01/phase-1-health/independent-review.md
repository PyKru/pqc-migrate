---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# CRI-HEALTH-01 — Independent review (Phase 1)

| Field | Value |
|---|---|
| Task | **CRCR-60** / `CRI-ENGINEERING-01` Phase **1** |
| Slice | **CRI-HEALTH-01** CI / security recovery |
| Role | **Independent Reviewer** (adversarial — no rubber-stamp; **do not start Phase 2**) |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/49 (**draft**) |
| Branch | `engineering/cri-integrated-platform-evolution` |
| **Reviewed tip** | `5c7fe94f7e36ec17a73bf058f6b956e864d3266d` |
| Base | `d8fc6fc6d8d1c44ce8bc5ce01eb268a510294b38` (#48 already on `main`) |
| IW pack | [`baseline.md`](./baseline.md) · [`failure-register.md`](./failure-register.md) · [`remediation-report.md`](./remediation-report.md) |
| Freeze | `CRI_HEALTH_01_CI_SECURITY_RECOVERY` |
| Recorded | 2026-12-03T07:24Z (UTC) |
| **Verdict** | **VERIFIED_WITH_LIMITATIONS** |
| **Phase 2 baseline** | **AUTHORIZED** under §7 |

### Verdict rationale (one line)

Tip `5c7fe94` clears the three Semgrep blockers with root-cause code changes (Ajv `allErrors: false`, non-literal RegExp removal, narrow layout typing), no silent suppressions of those rules, no security weakening of fail-closed CBOM / boundary SoT detection, and no redo of PR #48 — residual limitations are hygiene/tooling nuance only.

---

## 1. Tip / scope / #48 gate

| Check | IR |
|---|---|
| Origin PR #49 `head` | `5c7fe94f7e36ec17a73bf058f6b956e864d3266d` (**exact**) |
| Base | `main` @ `d8fc6fc…` |
| Draft / unmerged | **Yes** |
| Diff `d8fc6fc..5c7fe94` | **9** files · +749/−9 — `schema-validate.ts`, `cri-module-boundaries.ts`, `layout.tsx`, security regression test, `docs/cri-engineering-01/**` |
| Overlap with #48’s 11-file TS set | **None** |
| `security.yml` / CodeQL workflow edits | **None** (pre-existing unrelated `--exclude-rule` lines unchanged) |
| Phase 3 / BENCH / rename / prod-migrate expansion | **Absent** from diff |

**#48 not redone — confirmed.**

---

## 2. Adversarial challenge of remediations

### 2.1 F-01 — Ajv `allErrors: true` → `false` — **PASS** (hardening, not weakening)

| Probe | IR |
|---|---|
| Code change | `core/interop/cbom/schema-validate.ts` sets `allErrors: false` + rationale comment |
| Semgrep rule intent | Unbounded Ajv error allocation / DoS under adversarial docs |
| Fail-closed | Malformed inputs still `ok: false` (SPDX-as-bomFormat, incomplete CycloneDX, non-object) |
| Multi-issue honesty | Structural subset validator still contributes actionable multi-issue detail; official path may enumerate fewer Ajv errors — **acceptable DoS tradeoff**, not a pass-through |
| Suppression | **None** (`nosemgrep` / new `--exclude-rule` for this rule **not** introduced) |
| Regression test | Asserts `allErrors: false` present and malformed doc fail-closes |

**Not a silent suppression.** Security posture improves for the Semgrep finding class.

### 2.2 F-02/F-03 — Non-literal `RegExp(${symbol})` — **PASS**

| Probe | IR |
|---|---|
| Removal | No `new RegExp(...${symbol}...)` remains in `fileExportsSymbol` |
| Replacement | JS-identifier allowlist + `indexOf` / brace-list parsing |
| Adversarial cases | Direct/type/class/enum/async/fn, brace + `as`, multiline brace, prefix false-positive, regex-inject symbol → **all matched expectations** |
| Real SoT spot-check | `provenanceImpliesCertification`, `pqmFacadeAuthorizesProductionMigration`, `legacyCliRemainsSoT` → **detected** |
| Boundaries post-fix | **580** edges · unexpected **0** |
| Residual (non-blocking) | Forms with comments between keywords/`export default function Name` still undetected — **same class of gaps** as the prior RegExp optional-keyword design for shared-domain SoT IDs (controlled identifiers, not HTTP input) |
| Suppression | **None** |

**Not a silent suppression.** Boundary SoT scanning remains effective on tip exports used by the harness.

### 2.3 F-04 — Layout `LayoutProps` → `ReactNode` — **PASS** (narrow hygiene)

| Probe | IR |
|---|---|
| Change | `src/app/layout.tsx` uses `{ children: ReactNode }` |
| Bare `tsc --noEmit` | **exit 0** on tip (without relying on prior claim alone) |
| Scope vs #48 | **Not** in #48 file set |
| Security | Typing hygiene only; no auth/crypto/SAST surface change |

### 2.4 Silent suppression / security-weakening audit — **PASS**

| Check | IR |
|---|---|
| Diff introduces `nosemgrep` / disable comments for Ajv or RegExp rules | **No** |
| Diff adds Semgrep `--exclude-rule` for the failing rules | **No** (`security.yml` untouched) |
| Pre-existing excludes (mutable action tag / dependabot cooldown) | Unrelated; **not** this slice |
| CBOM validation made more permissive (`ok: true` on bad docs) | **No** — still fail-closed |
| Hard-false / hold reopen / Phase 3·BENCH expansion | **Not present** |

---

## 3. Verification re-run (IR host)

| Command | Result |
|---|---|
| Semgrep (CI-equivalent configs + `--error` + same excludes) | **0 findings** (pip `semgrep`; Docker unavailable on IR host) |
| `tests/unit/security/cri-health-01-semgrep-remediation.test.ts` + cbom-schema + cri-transform | Green (cri-transform **329** in broader pass) |
| `./node_modules/.bin/tsc --noEmit` | **exit 0** |
| `npm run boundaries` | OK · **580** · unexpected empty |
| `npm run test:gates` | **pass** |
| `npm test` | **1189** passed · **3** skipped · **197** files |
| `npm audit --audit-level=high` | **0** |

IW baseline claim that tip `ci.yml` was already green / CodeQL @v3 green is consistent with “no CodeQL bump / no CI workflow edit” in this PR; IR did not re-fetch GitHub Actions run pages as authoritative beyond IW URLs + local green suite.

---

## 4. Findings

### Blocking
**None.**

### Limitations (accepted — drive WITH_LIMITATIONS)

1. **L1 — Semgrep runner:** IR used pip `semgrep` with CI-equivalent flags (no Docker). Findings **0**; residual risk that the exact `semgrep/semgrep` image revision differs is low given identical configs/rulesets requested.
2. **L2 — Official Ajv error cardinality:** `allErrors: false` may return fewer official-schema error objects than before; structural subset still multi-issue; fail-closed preserved.
3. **L3 — Export detector edge forms:** comment-split declarations / `export default function Name` not detected (controlled SoT symbols; boundaries still green).
4. **L4 — Layout typing precision:** loses generated `LayoutProps<"/">` route typing in exchange for bare-tsc portability — intentional Phase 0 IR L1 follow-through.

### Remediations required
**None** for Phase 1 acceptance.

---

## 5. Holds / mission bind (preserved)

Phase 1 docs + diff preserve: CRI-00 **EXTERNAL_HOLD**; Phase 3 / BENCH-03/04 expansion **NOT_AUTHORIZED**; auto prod cert **FORBIDDEN**; no rename; no prod crypto migrate; no `CONTINUOUS_INGESTION_READY` claim.

---

## 6. Challenge of IW “PENDING IR / freeze” packaging

| IW claim | IR |
|---|---|
| Root-cause fixes, not suppressions | **Confirmed** |
| Semgrep 0 / suite 1189/3 / tsc / gates / boundaries | **Confirmed** on IR host |
| Did not redo #48 | **Confirmed** |
| Did not expand Phase 3 / BENCH | **Confirmed** |
| CodeQL already green — no bump | **Consistent** (no workflow change) |

---

## 7. Phase 2 (baseline) authorization

**AUTHORIZED** — coordinator may dispatch Phase 2 baseline work **only** under:

1. Tip lineage includes `5c7fe94` (or successor that preserves these remediations).  
2. Continue most-restrictive binds (Phase 3 / BENCH-03/04 expansion **NOT_AUTHORIZED**; CRI-00 hold; FORBIDDEN auto-replace; hard-false; no rename).  
3. Do **not** reintroduce `allErrors: true` or `new RegExp(\`…${symbol}\`)` without a new security design review.  
4. IR does **not** start Phase 2.

---

## 8. Bottom line

**VERIFIED_WITH_LIMITATIONS** on tip `5c7fe94f7e36ec17a73bf058f6b956e864d3266d` (PR #49 draft).

CRI-HEALTH-01 Semgrep remediations survive adversarial review: no silent suppressions of the failing rules, CBOM remains fail-closed, boundary export detection remains effective, #48 not redone. **Phase 2 baseline is AUTHORIZED** under §7. **IR did not start Phase 2 and did not merge.**
