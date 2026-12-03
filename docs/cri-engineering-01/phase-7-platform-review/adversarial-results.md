---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# Phase 7 §7.4 — Cross-capability adversarial results

| Field | Value |
|---|---|
| Task | **CRCR-60** / `CRI-ENGINEERING-01` Phase **7** |
| Reviewed tip | `5cec102608426cc6c99f4a3ebfd20e1d76a354d4` |
| Recorded | 2026-12-03T08:16Z (UTC) |
| Suite outcome | **PASS** (no blocking fails) |

> Authoritative filled matrix for IR. IW scaffold [`cross-slice-matrix.md`](./cross-slice-matrix.md) remains an IW-owned PENDING shell (not overwritten).

## Verification runs

| Run | Result |
|---|---|
| `npm test` | **201** files · **1222** passed · **3** skipped (code tip ≡ `52f998f`; `5cec102` docs-only) |
| `npm run boundaries` | **590** edges · unexpected **[]** · TX-DEP-006 **0** · head `5cec102` |
| Focused preserve | SSH 9/9 · reconcile 7/7 · multifile 9/9 · OPS-02 8/8 · Semgrep 3/3 |
| Ephemeral Phase 7 adversarial vitest | **4/4** (honesty / dual-inventory / WM+auth+mutation / multifile) |

## Filled cross-slice matrix

| Theme | Slice | IR |
|---|---|---|
| Tip pin exact | PR #49 head | **PASS** — `5cec102608426cc6c99f4a3ebfd20e1d76a354d4` |
| Health / Semgrep honesty | Phase 1 | **PASS** — suite green; no blanket suppressions reopened |
| Baseline boundaries | Phase 2→7 | **PASS** — unexpected=[]; TX-DEP-006=0 |
| SSH fingerprint = file bytes | Phase 3 | **PASS** — COLLECT-02 9/9 |
| `filesystem_ssh` ≠ provenance sourceKind | Phase 3 | **PASS** — carry-forward + suite |
| Reconcile without merge | Phase 4 | **PASS** — `mergesDualInventory=false`; refuse merge throws |
| Absence ≠ deletion | Phase 4 | **PASS** — `unobserved_in_peer_scan` |
| False ± discovery (same-string ids) | Phase 4 | **PASS** — conflict + `not_asserted` / `not_confirmed` |
| Multifile incomplete / digest rewrite | Phase 5 | **PASS** — fail-closed |
| Lifecycle honesty helpers | Phase 5 | **PASS** — recommendation≠approval; plan≠execution; approval≠verified; discovered≠verified |
| Failed/partial ≠ WM advance | Phase 6 | **PASS** — injectFailure leaves WM unchanged |
| Never READY | Phase 6 | **PASS** — `readinessClaim=null`; helper false |
| Unknown ≠ healthy | Phase 6 | **PASS** — empty/failed not authoritative/healthy |
| No distributed bus | Phase 6 | **PASS** — same-host lock + non-claims only |
| Unauthorized actions | Cross | **PASS** — ingest auth / execute / history rewrite / replay refused |
| Historical verdict mutation | Cross | **PASS** — rewrite + replay throw |
| Holds composition | All | **PASS** — most-restrictive bind intact |
| Draft FINAL honesty | FINAL report | **PASS** — IW remains `PENDING_INDEPENDENT_REVIEW`; no self-VERIFIED |

## False ± discovery notes

- Same-string id across Model A/B produces conflict + rejected correspondence; never merges.  
- Heuristic location/algorithm overlap may create **candidates** only — never equivalence.  
- Incomplete discovery / peer absence never encodes deletion.

## Watermark / conflict notes

- Only `COMPLETED && !incomplete` reconcile writes success WM.  
- Continuous-ingest cycles never write WM.  
- FAILED without WM surfaces `RECONCILIATION_FAILED` freshness — not healthy/current.
