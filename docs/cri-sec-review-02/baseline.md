---
cursor:
  subagentId: "bc-1b1363e1-ebb0-5499-9cd0-041a2634ae52"
---

# CRI-SEC-REVIEW-02 — Stage 1 baseline

| Field | Value |
|---|---|
| Task | **CRCR-63** / `CRI-SEC-REVIEW-02` Stage **1** |
| Tip required | `90a5ba1f3428745d727873a8da2bba3fcc1d6e73` |
| Tip confirmed | **Yes** — `git fetch origin main` → `origin/main` == tip |
| Tip subject | `fix(codeql): clear insecure temp-file and useless-assignment alerts on main (#51)` |
| IW | `bc-1b1363e1-ebb0-5499-9cd0-041a2634ae52` |
| IR (verdict owner) | `bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd` — owns `independent-review.md` |
| Stage 2 | **NOT STARTED** — wait for Stage 1 IR PASS + coordinator authorize `CRI-COLLECT-02` |
| Recorded | 2026-12-03T08:55Z (UTC) |

## Holds preserved (most-restrictive)

| Hold | Posture |
|---|---|
| CRI-00 EXTERNAL_HOLD | Preserved — not reopened |
| Product Phase 3 / BENCH-03/04 expansion | **NOT_AUTHORIZED** |
| Production crypto migrate / auto-replace | **FORBIDDEN** — hard-false façades unchanged in intent |
| Continuous ingest READY claim | Never emit `CONTINUOUS_INGESTION_READY` |
| Rename package to `cri` | Not done |

## GitHub Actions @ tip `90a5ba1` (PyKru/pqc-migrate mirror)

| Workflow | Run | Conclusion | Annotations |
|---|---|---|---|
| `security.yml` | [47068632767](https://github.com/PyKru/pqc-migrate/actions/runs/47068632767) | **success** (7/7 jobs) | CodeQL job: **2** deprecation warnings (`codeql-action@v3` / Node 20) |
| `ci.yml` | [47068632892](https://github.com/PyKru/pqc-migrate/actions/runs/47068632892) | **success** (9/9 jobs) | `test` job: **10** ESLint unused-var warnings |

**Rule applied:** CI-green alone does **not** clear CodeQL alerts. Alert status vs tip is tracked in [`alert-register.md`](./alert-register.md).

## Stage 1 IW scope delivered

| Item | Result |
|---|---|
| A — Alerts #43–#56 vs tip | Source remediation verified; **dashboard state unreadable unauthenticated** (see alert-register) |
| B — Adversarial FS hardening review | See [`hardening-notes.md`](./hardening-notes.md) |
| C — CodeQL Action v3→v4 + clean CI warnings | Workflow bumped to `@v4`; CI-visible unused-var sites cleared via `void` (no test weakening / no rule disable) |
| D — Evidence pack | This directory — **not** `independent-review.md` |

## Local probes (IW host, tip + Stage 1 delta)

| Probe | Result |
|---|---|
| `origin/main` SHA | `90a5ba1f3428745d727873a8da2bba3fcc1d6e73` |
| `tsc --noEmit` | pass |
| Targeted vitest (containment + safe-fs + scale + PQM façade + Semgrep remediation) | **37/37** pass |
| ESLint on the 4 CI-warning files | **0** warnings after Stage 1 fix |
| `github/codeql-action/{init,autobuild,analyze}` | pinned **`@v4`** in `.github/workflows/security.yml` |

## Out of scope this Stage

- `docs/cri-sec-review-02/independent-review.md` (IR only)
- Stage 2 `CRI-COLLECT-02` (new collector vertical; SSH collect-02 already shipped — pick a different gap after IR PASS + auth)
- Query-filter / Semgrep rule weakening
- Production crypto / Phase 3 / BENCH expansion
