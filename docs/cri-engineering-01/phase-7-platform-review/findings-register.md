---
cursor:
  subagentId: "bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd"
---

# Phase 7 §7.5 — Findings register

| Field | Value |
|---|---|
| Task | **CRCR-60** / `CRI-ENGINEERING-01` Phase **7** |
| Reviewed tip | `5cec102608426cc6c99f4a3ebfd20e1d76a354d4` |
| Recorded | 2026-12-03T08:16Z (UTC) |

## Blocking (must fix before VERIFIED)

**None.**

## Non-blocking limitations / residuals

| Id | Finding | Disposition |
|---|---|---|
| P7-L01 | Heuristic dual-inventory matching is weak (candidates only) | Accepted — honesty intact |
| P7-L02 | Lab/synthetic multifile only; digests ≠ org authenticity | Accepted |
| P7-L03 | ADV-006 multifile power-loss / non-journal TX residual | Carry-forward |
| P7-L04 | Same-host ops lock only; no ingest daemon; READY forever forbidden until separate readiness IR | Accepted / locked |
| P7-L05 | Auth doc debt: tip lab `PHASE_3` / `BENCH_*_AUTHORIZED` tokens vs mission **NOT_AUTHORIZED** expansion bind | Most-restrictive bind retained |
| P7-L06 | Duplicate export `failedOrPartialAdvancesSuccessWatermark` in ingest + reconcile modules | Hygiene — both hard-false |
| P7-L07 | IW README/FINAL tip pins cite `6b1954b` while PR head is `5cec102` (docs pin) | Hygiene — IR pins `5cec102` |
| P7-L08 | Bare `node` CLI directory-import friction; `tsx` works | Operator hygiene |
| P7-L09 | Phase packs’ WITH_LIMITATIONS residuals (PARSED SSH, no CLI for reconcile/relationships, etc.) | Carry-forward |

## IW blockers (only if remediation required)

**N/A** — no `REMEDIATION_REQUIRED` blockers. Optional hygiene for IW (not blocking merge readiness of review):

1. Update Phase 7 README / FINAL lineage tip cells from `6b1954b` → `5cec102`.  
2. Deduplicate `failedOrPartialAdvancesSuccessWatermark` SoT export (optional).

## Explicit non-actions preserved

Do **not** merge · do **not** emit READY · do **not** reopen Phase 3/BENCH expansion · do **not** merge dual inventories · do **not** authorize prod cutover.
