# BENCH-02-R2 Failure Analysis

**Label class:** PROTOCOL_PROVISIONAL (not independent human gold)  
**Critical false confirmations (dev + holdout):** **0**

## 1. Critical false confirmations

None. No case produced platform `CONFIRMED_APPLICABILITY` against a provisional non-confirm gold label.

## 2. Outcome mismatches (non-critical)

Primary pattern: for unknown/out-of-catalog families (SIKE, Rainbow, Falcon, SLH-DSA), provisional gold prefers `NOT_APPLICABLE` (or `CONFLICTING_EVIDENCE` for SIKE correction), while platform returns `INSUFFICIENT_EVIDENCE` or `QUARANTINED_EVIDENCE`.

| Pattern | Examples | Impact |
|---|---|---|
| SIKE break vs ML-KEM assets | R2P-011…013 | Fail-closed non-confirm; taxonomy soft |
| SIKE author note | R2P-014 | Gold CONFLICTING vs platform INSUFFICIENT |
| Rainbow break vs ML-* | R2P-015…017 | Fail-closed non-confirm |
| Falcon/SLH-DSA specs vs ML-* | R2P-028…031 | QUARANTINED vs NOT_APPLICABLE |

**Product defect filing (no fix in this assignment):** baseline catalog/applicability path lacks first-class SIKE/Rainbow/Falcon/SLH-DSA families, so negative applicability often collapses to insufficient/quarantine rather than crisp `NOT_APPLICABLE`. Reproducers are the case IDs above under frozen corpus hashes.

## 3. Comparator failures

`parameter_unaware` produces **13** critical FPs on development (negative control). Capable/transparent/parameter-aware-qualified rules track provisional gold more closely and also show **0** critical FPs.

## 4. Historical BENCH-02 zero-critical result

Preserved as historical fixture evidence only (`docs/bench-02-evaluation/`). Not reinterpreted; not mixed into R2 primary headlines.
