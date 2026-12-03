---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# CRI-SEC-REVIEW-02 — Independent review (Stage 1)

| Field | Value |
|---|---|
| Task | **CRCR-63** / `CRI-SEC-REVIEW-02` Stage **1** |
| Role | **Independent Reviewer** (adversarial; **do not implement collectors**) |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/52 (**open**, not draft) |
| Branch | `cursor/cri-sec-review-02-stage1-ae52` |
| **Reviewed tip** | `5fcb0e1fd6da3fa587b55c698b0129e25a3dbb56` |
| Base | `90a5ba1f3428745d727873a8da2bba3fcc1d6e73` (`main`; #51 CodeQL remediations) |
| IW pack challenged | [`baseline.md`](./baseline.md) · [`alert-register.md`](./alert-register.md) · [`hardening-notes.md`](./hardening-notes.md) · [`README.md`](./README.md) |
| Recorded | 2026-12-03T08:59Z (UTC) |
| **Verdict** | **VERIFIED_WITH_LIMITATIONS** |
| **Stage 2 `CRI-COLLECT-02`** | **AUTHORIZED** under §6 |

### Verdict rationale (one line)

Tip `5fcb0e1` keeps #51 CodeQL source remediations intact, adds honest `O_NOFOLLOW`/`O_EXCL` platform documentation, bumps CodeQL Action to `@v4`, and clears the cited CI unused-var warnings via `void` (no rule disable) — but CodeQL **dashboard/API confirmation remains `PENDING_AUTH`**, so alerts are **not** marked resolved from CI alone.

---

## 1. Tip / scope gate

| Check | IR |
|---|---|
| Origin PR #52 head | `5fcb0e1fd6da3fa587b55c698b0129e25a3dbb56` (**exact**) |
| Base | `90a5ba1…` (**exact**) — #51 already on `main` |
| `90a5ba1` ancestor of tip | **Yes** |
| Delta scope | `security.yml` v3→v4 · boundary/`void` unused-var clears · honesty comments · IW evidence docs under `docs/cri-sec-review-02/` |
| Query-filter / Semgrep weaken | **None** in Stage 1 delta (`codeql-config.yml` unchanged; no `eslint-disable` / inline CodeQL suppressions) |
| Collectors / Stage 2 | **Not started** |

---

## 2. Challenge matrix

### 2.1 CodeQL remediations (#43–#56 source) — **PASS (source) / PENDING_AUTH (dashboard)**

| Alert set | IR |
|---|---|
| #43 scale `mkdtempSync` + `wx`/`0o600` | **Present** |
| #44/#45 `cri/store.ts` `exclusiveWriteFile` `O_WRONLY\|O_CREAT\|O_EXCL\|O_NOFOLLOW` + `0o600` | **Present** |
| #47 paths `openDirectoryNoFollowFd` mode `0o700` | **Present** |
| #50 safe-fs `openReadNoFollow` mode `0o600` | **Present** |
| #48/#52–#56 continuous-ingest dead inits / unread catch assigns | **Absent** (remediated form retained) |
| #51 confidence `let band` without dead `"unknown-low"` init | **Present** |
| #46 / #49 | **Unmapped** — IR agrees: do **not** invent fixed/absent without dashboard identity |

**Dashboard / API (this IR host):**

| Probe | Result |
|---|---|
| `GET …/code-scanning/alerts` (unauthenticated) | **401** Requires authentication |
| `GET …/security/code-scanning` | **404** |
| `gh auth` | **Not logged in** |

**Disposition:** every mapped alert row remains **`PENDING_AUTH`** for dashboard state.  
**Rule honored:** CI / Actions green is **not** treated as alert clearance. IR does **not** mark #43–#56 resolved.

IW self-label `SOURCE_REMEDIATION_PRESENT_DASHBOARD_UNVERIFIED` — **accepted**.

### 2.2 FS hardening (`O_NOFOLLOW` / `O_EXCL`) — **PASS WITH LIMITATIONS**

| Control | IR (Linux host) |
|---|---|
| `fs.constants.O_NOFOLLOW` | **131072** present |
| Exclusive create + `0o600` | Fresh path → mode **0o600** |
| Exclusive create on pre-planted symlink | **EEXIST** (fail closed) |
| `O_RDONLY\|O_NOFOLLOW` on symlink | **ELOOP** |
| `writeFileSync` `flag:"wx"` on existing | **EEXIST** |
| Platform honesty comments | Present on store / safe-fs / scale / paths |
| Windows / no-`O_NOFOLLOW` equivalence | **Not claimed** (correct) |
| Store **read** path no-follow | Residual (documented) — not closed |
| Scale fixtures no-follow | **Not** claimed (wx only) — accepted for lab |

Containment + safe-fs extract suites: **pass** (31 tests across containment / safe-fs / PQM / Semgrep files in this IR session).

### 2.3 CodeQL Action v3 → v4 — **PASS**

`.github/workflows/security.yml`: `init` / `autobuild` / `analyze` all pinned **`@v4`**. Addresses Node-20 / v3 deprecation warnings cited on base tip runs. No new query excludes in Stage 1.

### 2.4 CI unused-var warning clears — **PASS**

| Check | IR |
|---|---|
| Mechanism | `void` on intentionally unused SoT-pinned hard-false params (+ one destructure) |
| Rule disable / Semgrep weaken | **None** |
| ESLint on Stage 1 warning files | **exit 0** / 0 warnings |
| Hard-false still false | PQM façade suite still green; helpers return `false` |

### 2.5 Holds composition — **PASS**

CRI-00 EXTERNAL_HOLD · Phase 3 / BENCH expansion **NOT_AUTHORIZED** · FORBIDDEN auto-replace · never `CONTINUOUS_INGESTION_READY` · no rename — not reopened by Stage 1.

---

## 3. Findings

### Blocking
**None** for Stage 1 acceptance under WITH_LIMITATIONS.

### Limitations

1. **L1 — Dashboard `PENDING_AUTH`:** Alerts #43–#56 (and unmapped #46/#49) are **not** confirmed fixed/absent on GitHub code-scanning. Operator/IR with auth must close this before any “alerts cleared” claim.  
2. **L2 — `O_NOFOLLOW` portability:** Linux exercised; Windows not equivalent — correctly non-claimed.  
3. **L3 — Residual TOCTOU:** `cri/store` reads and scale `wx` fixtures are not assurance-grade no-follow stacks.  
4. **L4 — CodeQL `mode` on `O_RDONLY`:** Analyzer satisfaction, not DAC change of existing files.  
5. **L5 — Origin checks empty** for PR #52 at review time; GitHub Actions status for this tip not independently re-fetched (base tip green runs cited by IW for `90a5ba1` only).

---

## 4. Challenge of IW packaging

| IW claim | IR |
|---|---|
| Source remediations present on tip | **Confirmed** |
| Dashboard unverified / PENDING_AUTH | **Confirmed** independently |
| CI-green ≠ alert clear | **Confirmed / binding** |
| Hardening honesty / non-claims | **Confirmed** under Linux probes |
| Stage 2 not started | **Confirmed** |
| IR owns this file | **Honored** |

---

## 5. Holds (carry forward)

CRI-00 **EXTERNAL_HOLD** · product Phase 3 / BENCH-03/04 expansion **NOT_AUTHORIZED** · FORBIDDEN auto-replace · no rename · no prod crypto · never emit `CONTINUOUS_INGESTION_READY` · hard-false façades · no dual-inventory merge · no query-filter weakening without separate auth.

---

## 6. Stage 2 (`CRI-COLLECT-02`) authorization

**AUTHORIZED** — coordinator may dispatch Stage 2 **only** under:

1. Tip lineage includes **`5fcb0e1`** (or successor preserving CodeQL v4 + FS honesty + #51 sinks).  
2. **Do not** treat Stage 1 as “CodeQL alerts cleared”; keep dashboard follow-up as a separate confirmation track.  
3. Collect a **different** collector gap than SSH (SSH COLLECT-02 already shipped under ENGINEERING-01).  
4. Preserve most-restrictive holds in §5; no prod crypto / Phase 3·BENCH reopen.  
5. **IR did not implement collectors and did not merge.**

---

## 7. Bottom line

**VERIFIED_WITH_LIMITATIONS** on tip `5fcb0e1fd6da3fa587b55c698b0129e25a3dbb56`.

Stage 1 security verification survives independent challenge for source remediations, FS hardening honesty, CodeQL `@v4`, and CI warning clears — with dashboard alert state explicitly **`PENDING_AUTH`**. **Stage 2 `CRI-COLLECT-02` is AUTHORIZED** under §6.
