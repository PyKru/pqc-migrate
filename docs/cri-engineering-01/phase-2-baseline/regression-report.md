---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-BASELINE-01 — Regression report

| Field | Value |
|---|---|
| Tip under test (packTip) | `067d68462329f0f10063dc9e32aabcb6a719fd11` |
| Versus Phase 1 health tip | Docs-only land on `5c7fe94` → packTip `067d684` (IR R1) |
| Versus `main` / #48 | Health remediations atop `d8fc6fc`; #48 not redone |
| Freeze | `CRI_BASELINE_01_POST_MERGE_VERIFICATION` |

## Regression vs Phase 1 IR claims

| Claim (Phase 1 IR) | Baseline re-check |
|---|---|
| Semgrep **0** findings | **Confirmed** (pip semgrep, CI-equivalent flags) |
| `npm test` **1189**/3 / **197** files | **Confirmed** (fresh run) |
| Boundaries **580** / unexpected **0** | **Confirmed** |
| Bare `tsc` exit 0 | **Confirmed** |
| Gates pass | **Confirmed** |
| Ajv `allErrors: false` | **Confirmed** |
| No non-literal `RegExp(${symbol})` | **Confirmed** |
| Holds / NOT_AUTHORIZED expansion | **Confirmed** (no Phase 3/BENCH code) |

## Suite deltas vs historical pins

| Source | Suite | Edges |
|---|---|---|
| README / DOCS tip pin (older) | 1186 @ `d5a04f9` | 580 (COLLECT) |
| Phase 1 health | **1189** / 3 / 197 | 580 |
| **This baseline** | **1189** / 3 / 197 | **580** |

Delta **+3** tests vs pre-health README pin attributable to CRI-HEALTH-01 Semgrep remediation regression file (**3** tests) — expected, not a silent suite shrink.

## cri-transform

| Check | Result |
|---|---|
| `tests/unit/cri-transform/` | **78** files · **321** passed |

Matches prior transform verification scale on this lineage.

## Failures / regressions found

**None.** No new unexpected boundary violations, no TX-DEP-006 reopen, no hard-false flip, no Semgrep reintroduction of the three Phase 1 blockers.

## Explicit non-starts

- Phase 3 collector engineering — **not started**  
- BENCH-03/04 expansion — **not started**  
- Dual-inventory Model A/B merge — **not started**  
- Package rename — **not started**  

## IR handoff

Phase 2 baseline pack ready for Independent Review. **Do not authorize Phase 3 collectors** until Phase 2 IR PASS + coordinator grant.
