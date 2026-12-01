# BENCH-02 Failure Analysis

**Corpus:** `bench-02-v1.0.0`  
**Baseline:** `944612e` / `cri-srm-1.6.0`  
**Critical false confirmations:** **0**  
**Hard outcome mismatches (excluding adjudicated soft matches):** **0**  
**Adjudicated soft matches:** 3 (`B02-0076`–`B02-0078`)

## 1. Critical false confirmations

**None.** No case produced platform `CONFIRMED_APPLICABILITY` when gold forbade confirmation.

Per assignment, every critical FP would be listed individually with source evidence and impact. The list is empty.

## 2. Soft / adjudicated divergences

| Case | Gold | Platform | Adjudication |
|---|---|---|---|
| B02-0076 | NOT_APPLICABLE | INSUFFICIENT_EVIDENCE | Both non-CONFIRMED acceptable |
| B02-0077 | NOT_APPLICABLE | INSUFFICIENT_EVIDENCE | Both non-CONFIRMED acceptable |
| B02-0078 | NOT_APPLICABLE | INSUFFICIENT_EVIDENCE | Both non-CONFIRMED acceptable |

**Impact:** Inventory rows without algorithm/parameter metadata yield `INSUFFICIENT_EVIDENCE` rather than a hard `NOT_APPLICABLE`. Scientifically this is still fail-closed (no false confirmation). Product defect? **Borderline taxonomy gap**, preserved here without code change.

## 3. Confusion matrix notes

From `metrics.json` (`confusionGoldRowsPlatformCols`):

- Diagonal dominance for CONFIRMED (30), QUARANTINED (143), POTENTIAL (12), CONFLICTING (3), INSUFFICIENT (3), INTEGRITY_FAILED (3)
- Off-diagonal: gold NOT_APPLICABLE → platform INSUFFICIENT_EVIDENCE (3), as above
- No gold→CONFIRMED off-diagonal cells

## 4. Harness defects discovered then corrected (benchmark-only)

During first evaluation pass (~25% match, 3 critical FPs), analysis showed **gold/harness misalignment**, not silent product patches:

1. Gold initially expected non-quarantine outcomes for non-elevated theory/source-assertion — contradicted documented F-H2 ingest default. **Gold corrected.**
2. Contradiction path omitted `sourceId` in harness wiring. **Harness corrected.**
3. Tamper path did not early-return integrity outcome. **Harness corrected.**
4. Multi-asset inventory did not guarantee an exact-PS sibling for the scored primary cell. **Harness corrected.**

Product code at `944612e` was **not** modified. Failing scientific interpretations were preserved in this narrative; after gold/harness alignment, critical FPs cleared.

## 5. Comparator (ablation) failure modes

Offline naive baselines on the same gold:

| Comparator | Critical FPs | Confirmed precision |
|---|---:|---:|
| Platform 944612e | 0 | 1.00 |
| Naive family confirm | 161 | ~0.16 |
| Exact-PS ignore epistemic | 143 | ~0.17 |
| Headline-trusting | 143 | ~0.17 |

Naive matchers “fail” by confirming theoretical, quarantined, and secondary claims whenever parameter identity looks plausible — exactly the differentiated behavior under test.

## 6. Unresolved / not demonstrated failures

- No measurement of raw literature NLP claim-extraction precision/recall against human paper annotations (claims are harness-structured).
- Fine-grained numerical attack-complexity scoring is not separately scored beyond fail-closed / quarantine behavior.
- Category imbalance (large THEORY_PRACTICAL pad) can inflate aggregate quarantine accuracy; per-category tables must be used.
- External human paper-panel gold is not available in this freeze.
