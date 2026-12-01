# BENCH-02-R2 Holdout Governance

## 1. Holdout membership

| Source IDs | Case cluster IDs | Intent |
|---|---|---|
| SRC-FIPS205 | CL-FIPS205-HOLDOUT | Unseen standard family (SLH-DSA) vs ML-* assets |
| SRC-EPRINT-2025-2195 | CL-EPRINT-2025-2195-HOLDOUT | Unseen resource-estimate paper |
| SRC-EPRINT-2026-279 | CL-EPRINT-2026-279-HOLDOUT | Unseen MLWE/LWE gap paper |
| SRC-ARXIV-2510-02162 | CL-NOMOD-HOLDOUT | Unseen experimental MLWE/Kyber-scoped work |

Holdout case count: **9** (see `primary-cases.json` `split=HOLDOUT`).

## 2. Custody

| Property | Status |
|---|---|
| Labels stored separately | Yes — `holdout/sealed-holdout-labels.json` |
| Hashed at freeze | Yes — in `SHA256SUMS.json` |
| Inaccessible to product code | Yes (product unmodified; labels not shipped into runtime) |
| Inaccessible to benchmark operator during corpus authorship | **No** — same operator authored development + holdout in one session |
| External escrow / dual control | **Not established** |

Custody tag in sealed file: `OPERATOR_SEALED_IMPERFECT`.

## 3. Reporting rule

Development and holdout metrics are published **separately** in `metrics.json`. No combined headline score is used to claim generalization.

## 4. Remediation for true sealing

1. External party generates holdout labels after development freeze hash is published  
2. Escrow sealed archive  
3. Operators run platform on holdout cases without label access  
4. Escrow opens; scores computed by third party  

Until then, holdout results are **exploratory**, not sealed-custody evidence.
