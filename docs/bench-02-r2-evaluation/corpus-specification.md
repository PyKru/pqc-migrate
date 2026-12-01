# BENCH-02-R2 Corpus Specification

**Corpus version:** `bench-02-r2-primary-v1.0.0`  
**Label version:** `bench-02-r2-provisional-labels-v1.0.0` (PROTOCOL_PROVISIONAL — not independent human gold)  
**Product baseline:** `944612e`  
**Lineage:** BENCH-02 `e4228be` · BENCH-02-R1 `c3d1cf9`  
**Preservation:** `docs/bench-02-evaluation/` and `docs/bench-02-review/` unchanged

## 1. Purpose

Remediate BENCH-02-R1 HIGH findings by constructing a **primary-source** research corpus with traceable DOIs/URLs, separate development/holdout splits, deduplicated BENCH-02 accounting, and fairer comparators — without fabricating human reviewers or overwriting historical BENCH-02 scores.

## 2. Counts (actual)

| Quantity | Value |
|---|---:|
| Primary-source cases | **50** |
| Independent sources (papers/standards/notes) | **17** |
| Claim/parameter case clusters | **19** |
| Development split | 41 |
| Holdout split | 9 |
| Synthetic rows mixed into primary metrics | **0** |

BENCH-02 historical fixture corpus remains at 200 rows / **42 effective clusters** after deduplication rules (`deduplication-report.md`). Synthetic adversarial material stays in BENCH-02 only as a historical/supplementary fixture pack — **not** scored in R2 primary headlines.

## 3. Scientific coverage

| Class | Intent |
|---|---|
| STANDARD_DEFINITION | FIPS 203/204/205; Kyber/Dilithium/Falcon specs |
| THEORETICAL | Classical Module-LWE hardness (ePrint 2020/1020) |
| RESOURCE_ESTIMATE | Albrecht 2015/046; ePrint 2025/2195; 2026/279 |
| DEMONSTRATED_ATTACK | Castryck–Decru SIKE; Beullens Rainbow; SCA papers |
| EXPERIMENTAL | ACM TECS survey; NoMod (holdout) |
| CORRECTION_RETRACTION | SIKE team insecurity note |

Families represented in cases: ML-KEM, ML-DSA, SLH-DSA, SIKE, Rainbow, Falcon, generic LWE. Exact ML-KEM-512/768/1024 and ML-DSA-44 asset bindings included. Positive breaks are **scheme-correct** (SIKE/Rainbow) and tested as **negative** against ML-KEM/ML-DSA estate assets.

## 4. Case schema

Each `corpus/primary-cases.json` row includes: stable `id`, `split`, `clusterId`, `sourceId`, source type, claim summary, **supportingPassage**, algorithm family, claim/asset parameter sets, scientific class, attack model, claimed-by-source vs protocol-supported reading.

## 5. What this corpus is not

- Not independently human-gold-labeled (see `gold-label-protocol.md`)
- Not a claim that 50 rows equal 50 independent papers (17 sources; 19 clusters)
- Not authorization for BENCH-03/04
