# BENCH-02-R3 Failure Analysis

## 1. Critical false confirmations (independent evaluation)

**None investigated under R3** — because **no independent evaluation was executed**.

There is no R3 case-level platform run against independent human gold. An empty critical-FP list here means “not evaluated,” not “validated zero.”

## 2. Process failures / blockers (in scope)

| ID | Severity | Finding |
|---|---|---|
| B1 | HIGH | Independent human reviewers unavailable; recruitment not completed |
| B2 | HIGH | Independent gold labels not established for the 50 primary cases |
| B3 | HIGH | Holdout custody `NOT_SEALED` / imperfect operator custody (R2 holdout) |
| B4 | MEDIUM | Therefore R3 cannot honestly claim sealed-holdout generalization |

## 3. Historical provisional signals (not R3 validation)

From frozen R2 provisional evaluation (unchanged):

- Development critical FPs vs provisional labels: 0  
- Holdout critical FPs vs provisional labels: 0  
- Soft taxonomy mismatches on out-of-catalog families remain as R2 product findings  

These figures are **not** re-interpreted as independently validated scientific performance.

## 4. Product defects

No new product execution in R3. No product-code changes. Prior R2 reproducers (SIKE/Rainbow/Falcon/SLH-DSA → soft `INSUFFICIENT`/`QUARANTINED` vs `NOT_APPLICABLE`) remain on file under `docs/bench-02-r2-evaluation/failure-analysis.md`.
