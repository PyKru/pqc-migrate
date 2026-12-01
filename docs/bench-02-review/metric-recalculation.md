# BENCH-02-R1 Metric Recalculation

## 1. Hash verification

All entries in `docs/bench-02-evaluation/SHA256SUMS` verified against current files: **ALL_OK**.

| Artifact | SHA-256 (verified) |
|---|---|
| corpus/cases.json | `0cf7bfe64e68322a3ab5aa5b8d398e633d19e1fab82916c833ce074ba0e2371d` |
| corpus/gold-labels.json | `a37b12ae0ec3e5b7ab8da2081c735c805efe263a745b1878aa7e1a80ab61432c` |
| case-results.json | `392a7a9419e8e75728d549447e5dfd75bac39f00e5f96dd7bd37b0908ff0823f` |
| metrics.json | `9a0acd91076ef1ce43777afa65eee6c5ebe21c581046b9c830ca46a592856beb` |

Embedded hashes in `case-results.json` / `metrics.json` match file hashes.

## 2. Independent recompute from per-case outputs

From `case-results.json` (200 EXECUTED, 0 ERROR):

| Metric | Published | Recomputed | Match |
|---|---:|---:|---|
| outcomeMatchRate | 1.0 | 1.0 | Yes |
| exact-label agreement | 0.985 (exec findings) | 197/200 = 0.985 | Yes |
| soft adjudicated matches | 3 | 3 (B02-0076–0078) | Yes |
| confirmedPrecision | 1.0 | 30/30 = 1.0 | Yes |
| confirmedRecall | 1.0 | 30/30 = 1.0 | Yes |
| criticalFalseConfirmations | 0 | 0 | Yes |

Confusion matrix and `byCategory` tables: **exact match** to published `metrics.json`.

### Soft-match effect (Finding M1)

| Definition | Rate |
|---|---:|
| Exact gold==platform | 197/200 = 0.985 |
| Including soft non-CONFIRMED adjudication | 200/200 = 1.000 |

Published headline `outcomeMatchRate: 1` is definition-dependent and must not be quoted without the soft-match footnote.

## 3. Frozen re-evaluation

Review harness `docs/bench-02-review/harness/frozen-reeval.ts` re-ran baseline `944612e` on frozen cases+gold **without rewriting** `docs/bench-02-evaluation/`.

| Result | Value |
|---|---|
| diffsVsPublished | **0** |
| criticalFalseConfirmations | 0 |
| confirmedPrecision/Recall | 1.0 |

Artifacts: `docs/bench-02-review/reeval/reeval-summary.json`.

Determinism: seed-stable harness paths reproduced identical outcomes on this machine/runtime.

## 4. Confidence intervals (Wilson, 95%)

| Estimator | Point | 95% CI | n |
|---|---:|---|---:|
| Critical FP rate | 0/200 = 0 | **[0, 0.0188]** | 200 |
| Soft-inclusive outcome match | 200/200 = 1 | **[0.981, 1]** | 200 |
| Exact-label agreement | 197/200 = 0.985 | **[0.957, 0.995]** | 200 |
| Confirmed precision | 30/30 = 1 | **[0.885, 1]** | 30 |
| Confirmed recall | 30/30 = 1 | **[0.885, 1]** | 30 |

**Finding M3:** Zero critical FPs is compatible with a true rate up to ~1.9% at n=200 (upper bound). Confirmed precision 1.0 on only 30 positives is compatible with true precision as low as ~0.89.

Effective independent n is lower after duplicate collapse → intervals widen further if computed on unique scenarios.

## 5. Confirmed applicability vs broader classification

| Task | What BENCH-02 measures well | What it does not |
|---|---|---|
| Confirmed precision/recall | Policy: elevate+exact PS → CONFIRM; else not | Truth of underlying cryptanalysis |
| Quarantine / theory routing | Dominant cell (143 quarantined) | Fine scientific taxonomy of attack papers |
| Claim extraction P/R | **Not measured** (structured claims) | NLP extraction quality |
| Attack-model/resource accuracy | Mostly presence/fail-closed | Numerical complexity correctness |

Do not equate confirmed-applicability precision with overall scientific claim-classification performance.

## 6. Ablation numbers recompute

Offline recomputation of published ablation definitions yields the same critical FP counts: family **161**, exact-PS-ignore-epistemic **143**, headline-trusting **143**. See `ablation-audit.md` for fairness caveats.
