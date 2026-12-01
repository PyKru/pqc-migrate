# BENCH-02-R2 Executive Findings

**Assignment:** Scientific Benchmark Remediation and Independent Evidence Establishment  
**Verdict:** `BENCHMARK_REMEDIATION_REQUIRED`  
**Product baseline:** unmodified `944612e`  
**Primary corpus:** `bench-02-r2-primary-v1.0.0` — **50 cases**, **17 sources**, **19 clusters**  
**Labels:** PROTOCOL_PROVISIONAL only (independent human gold **not available**)

## What changed vs BENCH-02 / R1

| R1 gap | R2 response |
|---|---|
| H1 fake dual reviewers | Refused; documented human reviewers unavailable |
| H2 post-hoc gold tuning | Freeze-before-exec + no post-freeze label edits |
| H3 pad inflation | Dedup report: 200 → 42 effective clusters |
| H4 no primary sources | 17 real standards/papers with DOI/URL + passages |
| H5 strawman ablations | Fairer rule baselines; unaware confirmer demoted to negative control |
| H6 no holdout | 9-case holdout split with imperfect custody disclosure |

Original BENCH-02 zero-critical result remains a **historical fixture** result only.

## Platform results (provisional labels — not IV)

| Split | n | Outcome match | Critical FPs | Confirmed P/R |
|---|---:|---:|---:|---|
| Development | 41 | ~0.78 | **0** | n/a (0 confirmed gold) |
| Holdout | 9 | ~0.67 | **0** | n/a |

Wilson-style intervals and confusion matrices: `metrics.json`.

Against fairer rule comparators on development: platform critical FPs remain 0; parameter-unaware negative control yields 13 critical FPs. Parameter-aware+qualified rules can match provisional labels slightly better than the platform on taxonomy of `NOT_APPLICABLE` vs `INSUFFICIENT`/`QUARANTINED` for out-of-catalog families.

## What the platform demonstrably does here

On this primary provisional set, it **does not emit confirmed applicability** for standards, hardness proofs, resource estimates, SCA implementation results, or wrong-family breaks (SIKE/Rainbow) mapped onto ML-KEM/ML-DSA assets.

## Where it fails / remains uncertain

- Soft taxonomy for unknown families (product limitation; reproducers listed in `failure-analysis.md`)  
- No independent human truth labels → cannot prove scientific correctness  
- Holdout not dual-control sealed  
- No raw-text NLP extraction benchmark  
- Differentiated intelligence vs competent external systems **not established**

## Are results scientifically defensible as independent validation?

**No.** They are defensible as a **transparent remediation package + provisional engineering evaluation** with honest limitations. Independent validation remains blocked on human gold and custody.

## Not demonstrated / not authorized

Enterprise readiness, certification, CRI-00 disposition, Phase 3 / CRI-03–05, BENCH-03/04, production crypto migration.

## Stop

Remediation report and independent review published under `docs/bench-02-r2-evaluation/`. Do not begin BENCH-03 or BENCH-04 under this assignment.
