# BENCH-02-R2 Deduplication Report

**Subject:** Original BENCH-02 corpus `bench-02-v1.0.0` (200 rows)  
**Rules version:** `bench-02-r2-dedup-1.0`  
**Machine artifact:** `dedup-clusters.json`

## 1. Rules

| Rule | Description |
|---|---|
| D1 | Identical `description` text → same cluster |
| D2 | THEORY_PRACTICAL + THEORETICAL_ONLY + ASYMP pads → one cluster regardless of PS/title index |
| D3 | COMPLEXITY_RESOURCES tag-only variants (SERIAL_TIME / PARALLEL_QBIT / PHYSICAL_VS_LOGICAL) → cluster per claim PS |
| D4 | Non-grid categories with titles differing only by PS digits → one cluster per (category, mode, mutation, integrity, contradiction flag) |
| D5 | ML-DSA vs ML-KEM family-mismatch rows → one cluster |
| D6 | PARAM_SPECIFICITY claim×asset×mode grid cells remain **distinct** (scientifically different discrimination tests) |

Superficial wording / index variation does **not** create independent scientific examples under D1–D5.

## 2. Before / after

| Metric | Value |
|---|---:|
| Original rows | 200 |
| Effective clusters | **42** |
| Multi-member clusters | 24 |
| Rows inside multi-member clusters | 182 |
| Singleton clusters | 18 |
| Largest cluster (ASYMP pad) | **107** |

## 3. Interpretation

Reporting “200 cases” without clustering overstated scientific diversity (BENCH-02-R1 H3). Effective sample size for scientific generalization from BENCH-02 fixtures is on the order of **~42 clusters**, not 200 independent papers.

Useful adversarial/fixture clusters remain valuable as a **synthetic regression supplement** but are excluded from R2 primary-source headline metrics.

## 4. R2 primary corpus clustering

R2 primary cases publish explicit `clusterId` fields. Actual: **50 cases → 19 clusters → 17 sources**. Metrics include `byCluster` breakdowns in `metrics.json`.
