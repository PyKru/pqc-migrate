# CRI-03 Limitations

| ID | Limitation | Severity |
|---|---|---|
| L-CRI03-01 | Diversity analysis structures taxonomy evidence; does **not** validate mathematical hardness | HIGH |
| L-CRI03-02 | Inventory footprint only via ACTIVE SRM `InventoryBinding`s — not live CBOM collectors | MEDIUM |
| L-CRI03-03 | Org criticality mapping deferred (separate org-context auth) | MEDIUM |
| L-CRI03-04 | Standardization maturity is catalog-identity heuristic, not a standards-body attestation | MEDIUM |
| L-CRI03-05 | A1 cryptographic custody remains **ADVANCED_NOT_COMPLETE** — not a closed trust root | HIGH |
| L-CRI03-06 | CRI-00 EXTERNAL_HOLD — no invented owners / `ACCEPTED_RISK` | HIGH |
| L-CRI03-07 | Hybrid / agility evaluation is out of scope (CRI-04/05) | MEDIUM |

## Honesty statements

- Algorithm-name count is **not** cryptographic diversity (`≠ mathematical independence`).
- Store IR disposition **`PASS_WITH_LIMITATIONS`** ([`independent-review.md`](./independent-review.md)); tip honesty land **NOT APPROVED** (docs sync only).
- A1 custody remains **ADVANCED_NOT_COMPLETE**.
- CRI-00 remains **EXTERNAL_HOLD** with owners `OWNER_UNKNOWN` and `ACCEPTED_RISK=0`.
- Authorization status for this pack is `CRI_03_AUTHORIZED` for the epic slice only.
