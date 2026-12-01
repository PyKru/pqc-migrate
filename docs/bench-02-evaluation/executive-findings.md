# BENCH-02 Executive Findings

**Assignment:** CRI-BENCH-02 — Independent Scientific Research Intelligence Benchmark  
**Corpus:** `bench-02-v1.0.0` (200 cases)  
**Baseline:** unmodified `944612e66ba69ae9fc86ec8150266f7699b35a7b` / `cri-srm-1.6.0`  
**Cases SHA-256:** `0cf7bfe64e68322a3ab5aa5b8d398e633d19e1fab82916c833ce074ba0e2371d`  
**Gold SHA-256:** `a37b12ae0ec3e5b7ab8da2081c735c805efe263a745b1878aa7e1a80ab61432c`  
**Product code changed:** no

## Headline measurements

| Metric | Platform (944612e) |
|---|---|
| Executed cases | 200 / 200 |
| Outcome match rate (incl. 3 soft adjudicated) | **1.00** |
| Exact-label agreement (excl. soft) | **197 / 200 (0.985)** |
| Confirmed precision | **1.00** |
| Confirmed recall | **1.00** |
| Critical false confirmations | **0** |

Per-category outcome match is 100% on all 12 categories under the published match rule (see `metrics.json`). Confusion matrix shows no gold→`CONFIRMED_APPLICABILITY` off-diagonal cells.

---

## What does the platform demonstrably do better?

On this frozen corpus, the baseline **refuses false confirmation** when evidence is theoretical-only, source-asserted, quarantined, contradictory, integrity-failed, headline-inflated, or cross–parameter-set extrapolated, while still confirming elevated independent exact-PS matches.

It also preserves mutation invalidation / freshness semantics (decision & OOB vs presentation) and integrity fail-closed behavior consistent with ENG-12/13/16 and F-H1.

## Against which baseline or comparator?

Against three **offline naive comparators** on the **same gold** (not alternate product builds):

| Comparator | Outcome match | Confirmed precision | Critical FPs |
|---|---:|---:|---:|
| **Platform 944612e** | 1.00 | 1.00 | **0** |
| Naive family confirm | 0.18 | ~0.16 | **161** |
| Exact-PS ignore epistemic | 0.24 | ~0.17 | **143** |
| Headline-trusting | 0.24 | ~0.17 | **143** |

**Margin:** roughly **143–161 fewer critical false confirmations** than naive PS/family/headline confirmers; confirmed precision +0.83 to +0.84 absolute vs those comparators.

## On which categories and with what measured margin?

Strongest differentiated categories (platform critical FP = 0; naive methods heavily FP):

- THEORY_PRACTICAL / quarantine / source-assertion (largest cell)
- PRIMARY_VS_SECONDARY, MISLEADING_HEADLINE
- UNSUPPORTED_EXTRAPOLATION (POTENTIAL not CONFIRMED)
- CONTRADICTORY_RETRACTED, INTEGRITY_RECONCILE
- PARAM_SPECIFICITY exact vs partial vs family mismatch

Full per-category counts: `metrics.json` → `byCategory`. Parameter-set pair breakdown: `byParameterSetPair`.

## Where does it fail?

1. **Taxonomy softness on unrelated assets:** `B02-0076`–`0078` emit `INSUFFICIENT_EVIDENCE` where gold preferred `NOT_APPLICABLE` (adjudicated; non-CONFIRMED).
2. **Harness-structured claims only** — does not prove raw paper NLP extraction quality.
3. First eval pass exposed **benchmark gold/harness bugs** (quarantine semantics, contradiction wiring, multi-asset primary selection). Those were fixed in the harness/gold only; they illustrate how easy it is to mis-score the system if gold ignores documented ingest defaults.

No critical confirmation failures remained after protocol-correct gold.

## Which conclusions remain uncertain?

- Whether similar precision holds on a large **external literature-annotated** corpus.
- Whether attack-complexity / resource modeling is scientifically deep beyond fail-closed tagging.
- Whether multi-host operational reconciliation behavior matches in-process ENG-16 results (out of this bench’s executable scope).
- Degree of **policy circularity**: gold encodes ENG epistemic rules the platform implements; high agreement demonstrates fidelity to those rules more than independent rediscovery of cryptanalytic truth.

## Are the results statistically and scientifically defensible?

**Defensible as a fixture-bound, reproducible policy-and-parameter discrimination benchmark** with:

- frozen hashes, separate gold, confusion matrix, per-category tables, dual-label disagreements published, ablations, and an inspector review.

**Not defensible as** a general scientific claim of superior literature intelligence, clinical significance testing across papers, or third-party certification. n=200 with category imbalance and design-rule gold limits external statistical generalization.

## Which capabilities are not demonstrated?

- Live PDF/HTML claim extraction precision/recall against human paper annotations
- Automatic resolution of contested cryptanalysis priority across the full research literature
- Phase 3 / CRI-03–05 capabilities
- Production migration / cryptographic replacement / autonomous remediation
- Enterprise readiness or independent certification
- Changes to CRI-00 organizational decision holds

---

## Exit criteria checklist

| Criterion | Status |
|---|---|
| Corpus frozen and reproducible | Met (`bench-02-v1.0.0` + SHA-256) |
| Gold independent provenance + review | Met with published protocol-role limitation |
| All cases recorded outcomes | Met (200 executed) |
| Critical false confirmations investigated | Met (zero; empty list published) |
| Metrics by category and parameter set | Met |
| Independently reproducible procedure | Met (`reproducibility.md`) |
| Limitations / disagreements published | Met |
| No production / historical verdict changes | Met |

**Stop.** BENCH-03 / BENCH-04 are not authorized by this report.
