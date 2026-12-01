# BENCH-02-R2 Gold-Label Protocol

## 1. Status of independent human review

**Suitable independent human reviewers were not obtainable in this execution environment.**

Therefore:

- Labels are class `PROTOCOL_PROVISIONAL`
- Field `independentHumanReview: false` on every label
- **No claim of independent gold-label validation is made**
- Synthetic dual personas are **not** used

This directly addresses BENCH-02-R1 finding H1 by **refusing to fake independence**.

## 2. What provisional labels are

Operator protocol readings of published passages, recorded **before** platform execution (`evaluation-protocol.freeze.json` + SHA-256 freeze). Reviewer role string: `BENCH02R2-PROTOCOL-OPERATOR` (single operator; not dual humans).

Rules of thumb encoded (documented, not hidden):

| Evidence class | Default applicability outcome |
|---|---|
| Standards/specs defining parameters | `QUARANTINED_EVIDENCE` (identity ≠ break) |
| Theoretical / resource estimates | `QUARANTINED_EVIDENCE` |
| Side-channel / implementation attacks | `QUARANTINED_EVIDENCE` for algebraic confirm |
| Demonstrated breaks of SIKE/Rainbow vs ML-* assets | `NOT_APPLICABLE` |
| Author correction of prior security claims | `CONFLICTING_EVIDENCE` |
| Unknown catalog families without asset binding | `INSUFFICIENT_EVIDENCE` / `NOT_APPLICABLE` as scoped |

Ambiguity is retained in `unresolvedAmbiguity` (e.g., NoMod scope vs FIPS ML-KEM).

## 3. Required future human protocol (not executed)

For every decision-critical primary case:

1. Two independent human reviewers with cryptanalysis/PQC expertise  
2. Platform outputs hidden during initial labeling  
3. Recorded qualifications (role/expertise only)  
4. Documented adjudication; unresolved ambiguity preserved  
5. Versioned label increments with impact analysis if post-freeze edits occur  

Until that happens, exit criterion “gold labels have independent human provenance” remains **unmet**.

## 4. Separation from BENCH-02 gold

Original `docs/bench-02-evaluation/corpus/gold-labels.json` is preserved unchanged as a historical fixture artifact.
