# BENCH-02-R1 Ablation Audit

## 1. What the published “ablations” are

Located in `metrics.json` → `ablations`. They are **offline rule functions** over case metadata + gold, not alternate product builds, not literature systems, and not the same runtime path as the platform.

| Comparator | Rule (essence) | Critical FPs | Confirmed precision |
|---|---|---:|---:|
| platform_baseline_944612e | Full CRI path | 0 | 1.00 |
| naive_family_confirm | CONFIRM if asset looks like ML-KEM PS | 161 | ~0.16 |
| naive_exact_ps_ignore_epistemic | Exact/partial PS only; ignore trust/theory | 143 | ~0.17 |
| headline_trusting | Alarming headline → CONFIRM; else exact-PS ignore epistemic | 143 | ~0.17 |

## 2. Fairness and equivalence of inputs

| Criterion | Assessment |
|---|---|
| Same gold labels | Yes |
| Same case metadata | Yes |
| Equivalent evidence objects | **No** — platform receives store ingest, elevation, dimensions, integrity APIs; naive rules only see case fields |
| Same opportunity to output QUARANTINED/CONFLICTING/etc. | **No** — naive rules mostly emit CONFIRMED / POTENTIAL / NOT_APPLICABLE |
| Blind to epistemic mode | Deliberate — that is the ablation axis |

**Finding H5:** Comparators are useful as **gate ablations** (“what if we ignored quarantine?”) but are **not** fair competitive baselines and must not be narrated as state-of-the-art research-intelligence systems.

## 3. What each ablation isolates

| Comparator | Isolates | Does not isolate |
|---|---|---|
| naive_family_confirm | Cost of ignoring parameter exactness **and** epistemic gates | Contribution of integrity, mutation, contradiction modules alone |
| naive_exact_ps_ignore_epistemic | Value of epistemic/trust gates given PS matching | Parameter awareness alone (PS matching already included) |
| headline_trusting | Failure mode of title-driven confirmation | Realistic secondary-source triage pipelines |

Cleaner factorial ablations (not present) would include:

1. Exact-PS + honor quarantine/theory (no other modules)  
2. Family-only + honor epistemic gates  
3. Full platform minus integrity checks  
4. Full platform minus mutation invalidation  

Without those, the large FP gap (143–161) mostly shows that **blind confirmers are bad**, which is expected.

## 4. Reproducibility of ablation code

Ablation logic was applied post-eval in the BENCH-02 publication pipeline (not a checked-in pure function separate from metrics enrichment). R1 recomputed the same rules from cases+gold and matched published FP counts.

Recommendation: publish ablation functions as a frozen, reviewed script under the benchmark tree with unit tests — without changing historical metrics files.

## 5. Reporting guidance

Allowed claim:

> On this gold, ignoring epistemic qualification while matching ML-KEM parameter identity produces 143–161 critical false confirmations; the platform produced 0.

Disallowed claim:

> The platform outperforms state-of-the-art scientific research intelligence systems by ~150 critical FPs.

## 6. Audit conclusion

Ablations are **internally consistent strawmen**. They support a narrow statement about epistemic-gate value versus naive confirmers. They do **not** validate competitive differentiation. Remediation: add competent baselines or explicitly demote this section to “negative-control ablation.”
