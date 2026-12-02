# Holdout Access Log (Remediation Scaffolding)

Append-only narrative companion to machine integrity checks.  
Legacy R2 holdout remains **published-repo** material — not secret escrow.

| At (UTC) | Actor | Action | Exposure |
|---|---|---|---|
| 2026-12-01 (R3) | BENCH-02-R3-operator | Custody assessment read | published-repo-artifacts |
| 2026-12-02 | BENCH-02-HOLDOUT implementation worker | Re-verify SHA-256 of R2 holdout labels + primary cases + R3 integrity manifest | published-repo-artifacts |
| 2026-12-02 | BENCH-02-HOLDOUT implementation worker | Authored dual-control / NON_HOLDOUT_QUALIFIED protocols; **did not** open or rewrite sealed escrow (none exists) | protocol scaffolding only |

No dual-control seal open/close events exist because no sealed escrow was created.
