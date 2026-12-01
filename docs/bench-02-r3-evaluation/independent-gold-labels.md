# BENCH-02-R3 Independent Gold Labels

## Status

**NOT ESTABLISHED.**

Independent human gold labels were **not** created for the 50 primary-source cases.

| Requirement | Status |
|---|---|
| Two independent human judgments on decision-critical cases | Not obtained |
| Labels blind to platform outputs | N/A (no human labeling session) |
| Scientific scope / family / PS / attack model / theory-vs-practical / applicability | Not independently labeled |
| Ambiguity preserved rather than forced | N/A |

## What exists (historical only)

| Artifact | Class | Independent human? |
|---|---|---|
| `docs/bench-02-r2-evaluation/corpus/provisional-gold-labels.json` | PROTOCOL_PROVISIONAL | **No** |
| `docs/bench-02-r2-evaluation/holdout/sealed-holdout-labels.json` | PROTOCOL_PROVISIONAL | **No** |
| `docs/bench-02-evaluation/corpus/gold-labels.json` | Fixture design-rule gold | **No** |

R3 does **not** promote R2 provisional labels to independent gold.

## Machine-readable stub

See `independent-gold-labels.json` in this directory: empty `labels` object with `status: "BLOCKED_NO_INDEPENDENT_REVIEWERS"`.
