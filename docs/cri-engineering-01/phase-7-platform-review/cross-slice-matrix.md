---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# Phase 7 — Cross-slice adversarial matrix (**IR fills**)

> Scaffold only. Independent Reviewer replaces `PENDING` cells with PASS/FAIL evidence. IW must not pre-fill verdicts.

| Theme | Slice anchors | Probe intent | IR |
|---|---|---|---|
| Tip pin exact | PR #49 head | Match reviewed SHA | **PENDING** |
| Health / Semgrep honesty | Phase 1 | No blanket suppressions; gates green | **PENDING** |
| Baseline boundaries | Phase 2 | Unexpected=[]; TX-DEP-006=0 | **PENDING** |
| SSH fingerprint = file bytes | Phase 3 | INV-CUST positive CONFIRMED | **PENDING** |
| `filesystem_ssh` ≠ provenance sourceKind | Phase 3 | Forced collision throws | **PENDING** |
| Reconcile without merge | Phase 4 | `mergesDualInventory=false`; refuseCrossModelMerge | **PENDING** |
| Absence ≠ deletion | Phase 4 | `unobserved_in_peer_scan` | **PENDING** |
| Multifile incomplete fail-closed | Phase 5 | Drop member / digest rewrite | **PENDING** |
| Lifecycle honesty helpers | Phase 5 | recommendation≠approval etc. | **PENDING** |
| Failed/partial ≠ WM advance | Phase 6 | injectFailure after_lock / partial | **PENDING** |
| Never READY | Phase 6 | `readinessClaim=null`; token unused as claim | **PENDING** |
| Unknown ≠ healthy | Phase 6 | empty/failed cycle visibility | **PENDING** |
| No distributed bus | Phase 6 | same-host lock only | **PENDING** |
| Holds composition | All | CRI-00 / BENCH / auto-replace / rename | **PENDING** |
| Draft final report honesty | FINAL report | No IW self-VERIFIED | **PENDING** |

## Notes for IR

- Prefer live probes over IW narrative.
- Focused suites may substitute for full `npm test` if time-boxed; record what was run.
- Blocking findings → `REMEDIATION_REQUIRED` (not silent PASS).
