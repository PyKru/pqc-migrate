# BENCH-02-R3 Holdout Custody Assessment

## Subject

R2 holdout defined in `docs/bench-02-r2-evaluation/holdout/sealed-holdout-labels.json`  
Sources: FIPS 205, ePrint 2025/2195, ePrint 2026/279, arXiv:2510.02162 (NoMod)  
Cases: 9 (`split=HOLDOUT` in R2 primary corpus)

## Integrity classification

### `NOT_SEALED` / `CUSTODY_COMPROMISED_FOR_INDEPENDENCE_CLAIMS`

A compromised or imperfect holdout **must not** be described as sealed. R2 already tagged custody `OPERATOR_SEALED_IMPERFECT`. R3 confirms that label.

## Assessment checklist

| Check | Result |
|---|---|
| Sources unused in product implementation at `944612e`? | Likely unused as product inputs; still used in **same-session** R2 benchmark authorship |
| Holdout preparation separated from benchmark execution operators? | **No** — same operator authored corpus, provisional labels, and executed platform |
| Distinct custodians / dual control? | **No** |
| Labels hashed at freeze? | Yes (R2 `SHA256SUMS.json`) |
| Label access restricted until protocol+baseline frozen? | File separation only; operator had full access pre- and post-freeze |
| Access / exposure log? | **None** beyond git history of the repo |
| Leakage to implementation/tuning? | Product code unchanged; **benchmark** construction had full holdout visibility |

## Decision on creating a new holdout in R3

**No new holdout was created** in this assignment.

Reason: establishing a genuinely sealed holdout requires external custodians and independent labelers. Creating another same-operator holdout would repeat the custody failure while appearing to “fix” sealing. That would be misleading.

## Qualified evaluation mode

Until dual-control sealing exists, evaluations may proceed only as:

- **Non-holdout / provisional** evaluation against openly disclosed labels, or  
- Deferred independent evaluation pending external custody  

R3 selects **deferred independent evaluation** (see `frozen-evaluation-protocol.md`). R2 provisional results remain historical comparison only.
