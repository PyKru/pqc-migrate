---
cursor:
  subagentId: "bc-1b1363e1-ebb0-5499-9cd0-041a2634ae52"
---

# CRI-SEC-REVIEW-02 — CodeQL alert register (#43–#56)

| Field | Value |
|---|---|
| Tip under review | `90a5ba1f3428745d727873a8da2bba3fcc1d6e73` |
| Prior remediation | Origin PR **#51** / commit `23f44e8` (merged as tip) |
| Prior IW notes | `/cursor/stores/bc-bd076739-f4ef-4374-9b14-c29d9ade6a85/internal/codeql-alerts-main-remediation.md` |
| Dashboard access (this IW) | **Unavailable** — unauthenticated `/security/code-scanning` → 404; API → 401; `gh` unauthenticated |

## Method (not CI-green alone)

1. Confirm tip contains PR #51 remediations at the cited sinks (source).
2. Map each alert number from the CRCR-62 remediation table.
3. Treat CodeQL Actions **success** as necessary but **not sufficient** for “alerts cleared.”
4. Record dashboard confirmation as **PENDING_AUTH** until an authenticated `code-scanning/alerts` read is possible (IR or operator).

## Register

| Alert | Rule (per #51) | Tip sink / change present? | Dashboard state @ tip |
|------:|---|---|---|
| **#43** | `js/insecure-temporary-file` | **Yes** — `cri/scale-validation.ts`: `mkdtempSync` workRoot; fixture writes `{ flag:"wx", mode:0o600 }` | **PENDING_AUTH** |
| **#44** | `js/insecure-temporary-file` | **Yes** — `cri/store.ts` `exclusiveWriteFile` / `atomicWrite`: `O_WRONLY\|O_CREAT\|O_EXCL\|O_NOFOLLOW` + `0o600` | **PENDING_AUTH** |
| **#45** | `js/insecure-temporary-file` | **Yes** — `cri/store.ts` `writeArtifact` uses same exclusive helper + random temp suffix | **PENDING_AUTH** |
| **#46** | *(not in CRCR-62 map)* | **Unknown** — not listed in #51 alert→change table; integer gap in “#43–#56” range label | **PENDING_AUTH** — do not invent |
| **#47** | `js/insecure-temporary-file` | **Yes** — `migration/assurance/paths.ts` `openDirectoryNoFollowFd` passes `mode:0o700` | **PENDING_AUTH** |
| **#48** | `js/useless-assignment-to-local` | **Yes** — `cri/continuous-ingest.ts` drops dead `reconcileOutcome = "refused"` initializer | **PENDING_AUTH** |
| **#49** | *(not in CRCR-62 map)* | **Unknown** — not listed in #51 table; integer gap | **PENDING_AUTH** — do not invent |
| **#50** | `js/insecure-temporary-file` | **Yes** — `capabilities/discovery/safe-fs.ts` `openReadNoFollow` passes `mode:0o600` | **PENDING_AUTH** |
| **#51** | `js/useless-assignment-to-local` | **Yes** — `capabilities/discovery/confidence.ts` uses `let band` without dead `"unknown-low"` init | **PENDING_AUTH** |
| **#52** | `js/useless-assignment-to-local` | **Yes** — dead `cycleStatus = "FAILED"` initializer removed | **PENDING_AUTH** |
| **#53** | `js/useless-assignment-to-local` | **Yes** — dead `incomplete = true` initializer removed | **PENDING_AUTH** |
| **#54** | `js/useless-assignment-to-local` | **Yes** — catch no longer assigns unread `reconcileOutcome` before `finish`+throw | **PENDING_AUTH** |
| **#55** | `js/useless-assignment-to-local` | **Yes** — catch no longer assigns unread `cycleStatus` | **PENDING_AUTH** |
| **#56** | `js/useless-assignment-to-local` | **Yes** — catch no longer assigns unread `incomplete` | **PENDING_AUTH** |

**Mapped alerts with tip source confirmation:** 12 / 12 from CRCR-62 (#43–#45, #47–#48, #50–#56).  
**Unmapped integers in stated range:** #46, #49 — require dashboard identity; IW does **not** claim them fixed or absent.

## CI vs alerts

| Signal | Observation |
|---|---|
| SAST (CodeQL) job @ tip | **success** (~1m35s) on run 47068632767 |
| Meaning | Analyze uploaded; job green ≠ each alert `#n` closed |
| Query filters | No new excludes this Stage; existing `js/disabling-certificate-validation` exclude unchanged |

## Stage 1 follow-through (this PR)

- Bump `github/codeql-action/{init,autobuild,analyze}` **v3 → v4** so the next analyze uses the non-deprecated Action (also clears the 2 CodeQL job deprecation warnings).
- IR should re-check dashboard after this PR’s CodeQL analyze lands (or via authenticated API) and record open/fixed for every row above in `independent-review.md`.

## Verdict for IR (IW — not final)

**SOURCE_REMEDIATION_PRESENT_DASHBOARD_UNVERIFIED** for mapped #43–#45/#47–#48/#50–#56 on tip `90a5ba1`.  
Do **not** treat as “alerts cleared” until dashboard/API confirms fixed/absent on `refs/heads/main` at this tip (or successor).
