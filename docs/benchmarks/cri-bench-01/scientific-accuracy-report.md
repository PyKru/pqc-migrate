# Scientific Accuracy Report

## Scope

Assesses research classification and parameter-specific applicability using **independent review lineage**, not a new third-party lab certification. No product code changed.

Baseline: `cri-srm-1.6.0` @ `944612e` (ENG-15/16 ops layer does not alter scientific outcome semantics).

## Evidence inventory (IV)

| Track | Verdict / result | Relevance |
|---|---|---|
| ENG-05 / F-H1, F-H2 | Closed on later lineage re-probes | Integrity + quarantine/source-assertion gates |
| ENG-09 / L-FA1, L-CX1 | Closed | Structure consistency; resource-assumption model |
| ENG-11 | `VERIFIED_WITH_LIMITATIONS` | Six-outcome multi-asset impact; CONFIRMED reachable |
| ENG-13 | `VERIFIED_WITH_LIMITATIONS` | M-IMPACT-01 closed |
| ENG-16 | `VERIFIED_WITH_LIMITATIONS` | Freshness overlay does not mint false CURRENT |

## Case-class results (from published IR matrices)

| Case class | Expected | Demonstrated (IV) | FP risk | FN risk |
|---|---|---|---|---|
| Exact PS + independently verified practical | `CONFIRMED_APPLICABILITY` | Yes (ENG-11) | Low if gates held | Low on fixture |
| Same family, different PS | `POTENTIAL` / partial | Yes | Soft over-inclusion if operators ignore `matchQuality` (L-IMPACT-02) | — |
| Unrelated / wrong algorithm | `NOT_APPLICABLE` | Yes | Low | — |
| Missing parameters | `INSUFFICIENT_EVIDENCE` | Yes | — | May look like FN to naive scorers |
| Theoretical-only | Not CONFIRMED | Yes | — | — |
| Quarantined practical | `QUARANTINED_EVIDENCE` | Yes (F-H2) | — | — |
| Contradictory research | `CONFLICTING_EVIDENCE` / blocked trusted | Yes | — | — |
| Claim decision mutation | Prior CONFIRMED INVALIDATED | Yes (ENG-13) | — | Transient until reconcile (L-MUT-02; mitigated ENG-16 visibility) |
| Title/summary edit | No invalidate | Yes (by design) | Social/metadata FP if UI misuses title | — |

## Exact parameter-set matching

**Requirement:** compare `parameterSetId` / published parameter identity — not algorithm-family labels alone.

| Check | Status |
|---|---|
| Family-only match ≠ CONFIRMED | **IV** |
| Exact PS required for CONFIRMED path | **IV** |
| PARTIAL_PARAMS → POTENTIAL | **IV** (soft FP if misread) |
| Inventory corpus with labeled PS rows | Fixture exists (n=12); large labeled corpus for ROC-style rates **NE** |

## False-positive / false-negative rates

| Metric | Value in BENCH-01 |
|---|---|
| Corpus-wide FP rate (CONFIRMED) | **NE** as a single percentage — IR suites are scenario matrices, not stratified population samples |
| Corpus-wide FN rate | **NE** same reason |
| Scenario-level FP on CONFIRMED gates | **0 failing IV probes** on published ENG-11/13/16 scientific gates |
| Known residual soft FP | POTENTIAL on PARTIAL_PARAMS (L-IMPACT-02); presentation prose (L-MUT-01) |

**Recommendation:** Before quoting numeric FP/FN rates externally, authorize a stratified labeled corpus (≥100 research×asset cells) with frozen ground truth — methodology §4.

## What this report does *not* claim

- Independent cryptographic proof of CIRG/Module-LWE mathematics.
- Production population accuracy.
- Superiority over enterprise risk engines on unlabeled customer estates.
