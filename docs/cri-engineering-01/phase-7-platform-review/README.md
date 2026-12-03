---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# Phase 7 — Full-platform Independent Review (scaffolding)

| Field | Value |
|---|---|
| Task | **CRCR-60** / `CRI-ENGINEERING-01` Phase **7** |
| Slice | **CRI-PLATFORM-IR-01** full-platform adversarial verification |
| Owner of verdict | **Independent Reviewer only** (`bc-82ed3448-2d12-579d-bf0a-376cb66fc9cd`) |
| IW role | Scaffolding + lineage package only — **no self-VERIFIED** |
| Freeze | `CRI_PLATFORM_IR_01_INDEPENDENT_VERIFICATION` |
| Tip under review | `6b1954b1c78e2ad5460fd5e9f750fa3fa9a2e32f` (scaffolding on `52f998f`) |
| PR | https://cursor.com/codebase/krutik-shah/pqc-migrate/pull/49 |
| Auth | Phase 6 IR §6 **AUTHORIZED** review-led Phase 7 |

## Pack contents

| File | Who fills |
|---|---|
| [`review-charter.md`](./review-charter.md) | IW scaffold (challenge scope) |
| [`cross-slice-matrix.md`](./cross-slice-matrix.md) | **IR fills** adversarial matrix |
| [`independent-review.md`](./independent-review.md) | **IR fills** — authoritative Phase 7 verdict |
| [`../FINAL_PLATFORM_ENGINEERING_REPORT.md`](../FINAL_PLATFORM_ENGINEERING_REPORT.md) | IW draft lineage; **IR owns final verdict cell** |

## Explicit non-actions (this scaffolding)

- Do **not** merge the PR.
- Do **not** emit `CONTINUOUS_INGESTION_READY`.
- Do **not** claim platform **VERIFIED** / **APPROVED** from IW.
- Do **not** weaken holds (CRI-00, Phase 3/BENCH NOT_AUTHORIZED, FORBIDDEN auto-replace, no dual-inventory merge, no prod cutover).
