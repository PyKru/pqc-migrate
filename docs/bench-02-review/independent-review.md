# BENCH-02-R1 Independent Review

**Assignment:** BENCH-02-R1 — Independent Benchmark Validity and Generalization Review  
**Product baseline:** `944612e66ba69ae9fc86ec8150266f7699b35a7b`  
**Benchmark publication:** `e4228bea72d85d2e96002f635d45a5db2fff2028`  
**Corpus:** `bench-02-v1.0.0` (200 cases)  
**Review posture:** review-only; original `docs/bench-02-evaluation/` outputs and gold labels **unchanged**

## Verdict

### `BENCHMARK_REMEDIATION_REQUIRED`

The published run is **arithmetically correct and bit-reproducible** against frozen hashes, and the platform shows **0 critical false confirmations** on this fixture set. Those facts do **not** establish BENCH-02 as an independently labeled, generalizable scientific-research intelligence benchmark.

Remediation is required before BENCH-02 results may be cited as independent evidence of differentiated research intelligence beyond a **policy-fidelity / regression fixture suite**.

## Summary of findings by severity

### HIGH

| ID | Finding |
|---|---|
| H1 | “Dual independent reviewers” are same-process synthetic roles (`dualLabel`), not independent humans; timestamps collapse to 2 instants |
| H2 | Gold decision rules were adjusted after observing platform outputs (admitted in BENCH-02 `failure-analysis.md`) — violates pre-registered independence |
| H3 | **107/200** cases are near-duplicate asymptotic THEORY_PRACTICAL pads with identical descriptions; effective diversity far below n=200 |
| H4 | **0** `REAL_SOURCE` primary-research paper cases; corpus is REAL_DERIVED identities + SYNTHETIC_ADVERSARIAL fixtures |
| H5 | Ablations are deliberately weak strawmen (ignore epistemic gates); not state-of-the-art or fair competitive baselines |
| H6 | No sealed holdout / unseen-source split; harness templates and ENG fixtures were known during construction |

### MEDIUM

| ID | Finding |
|---|---|
| M1 | Soft adjudication converts 3 exact-label mismatches into `outcomeMatchRate=1.0` |
| M2 | Policy circularity: gold encodes ENG/F-H2 rules the platform implements |
| M3 | Confirmed-class n=30 only; Wilson 95% CI for precision is about **[0.89, 1.00]** — point estimate 1.0 overstates certainty |
| M4 | Attack/resource “diversity” often does not change gold outcome (tag-only variants) |
| M5 | Structured harness claims — claim-extraction P/R against raw literature is unmeasured |

### LOW

| ID | Finding |
|---|---|
| L1 | Published SHA-256 manifest verifies; frozen re-eval diffs vs published = 0 |
| L2 | Confusion matrix and category tables recompute exactly |
| L3 | All 30 CONFIRMED gold cases use `INDEPENDENT_VERIFIED` (no epistemic-class contradiction in positives) |

## What remains trustworthy

- As an **engineering regression pack** for parameter gating, quarantine defaults, integrity, mutation, and contradiction fail-closed behavior at commit `944612e`, the suite is usable and reproducible.
- Critical false-confirmation count **0/200** on this corpus is correctly computed (exact-label agreement **197/200**).
- Naive confirmer ablations correctly show that **ignoring epistemic gates** produces many FPs — but that only bounds a weak comparator class.

## What is not established

- Independent scientific labeling of research literature
- Generalization beyond known fixtures / catalog identities
- Superiority vs competent research-triage systems
- Enterprise readiness or certification (out of scope; reiterated)

## Required remediations (before stronger claims)

1. External dual annotation on a **sealed, unseen-source** literature sample with pre-registered labels  
2. Deduplicate / rebalance corpus; publish effective-n and diversity metrics  
3. Replace strawman ablations with competent baselines (or clearly demote ablations to “gate ablation only”)  
4. Separate fixture-regression pack from scientific-intelligence benchmark branding  
5. Freeze gold **before** any platform observation; version rejected label sets

## Companion documents

| File | Focus |
|---|---|
| `corpus-validity.md` | Provenance, diversity, duplication |
| `gold-label-audit.md` | Independence, positives, disagreements |
| `leakage-analysis.md` | Template/fixture leakage; holdout |
| `metric-recalculation.md` | Independent recompute + CIs |
| `ablation-audit.md` | Comparator fairness |
| `generalization-plan.md` | Unseen-source evaluation plan |
| `reeval/` | Frozen re-evaluation artifacts |

## Boundaries respected

- No product-code changes  
- No alteration of original BENCH-02 outputs/gold  
- No historical verdict edits; CRI-00 hold untouched  
- Phase 3 / CRI-03–05 / BENCH-03–04 not started  
