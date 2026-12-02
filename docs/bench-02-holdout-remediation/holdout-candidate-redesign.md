# Holdout Candidate Redesign (Future H-SEAL-01 Pool)

**Status:** Design rules only — **no new holdout cases minted** in this slice.  
**Reason:** Minting another same-operator holdout would repeat the R2 custody failure while appearing to “fix” sealing.

## 1. Legacy Pool B (do not reseal)

| Case IDs | Sources | Custody |
|---|---|---|
| `R2P-042`…`R2P-050` | FIPS 205, ePrint 2025/2195, ePrint 2026/279, NoMod | `OPERATOR_SEALED_IMPERFECT` / `NOT_SEALED` |

These remain historical / exploratory. They may be independently **re-labeled** later, but must not be described as dual-control sealed solely because they were split in R2.

## 2. Requirements for a future sealed pool

| Requirement | Spec |
|---|---|
| Size | ≥50 cases preferred for Stage B generalization; minimum dual-control pilot ≥10 with disclosure |
| Sources | DOIs/URLs **absent** from BENCH-02 SRC register **and** absent from R2 development freeze hash contents used for tuning narratives |
| Labeling | ≥2 external humans; platform blinded; adjudication logged |
| Custody | Custodian A/B dual control per `dual-control-holdout-protocol.md` |
| Freeze | Gold hash published/escrowed before scoring |
| Separation | Development metrics never mixed into sealed headline without split reporting |

## 3. Suggested source classes (examples — not selected)

Stewards should pick concrete DOIs later; this list is **non-binding class guidance**:

- Post-freeze NIST / FIPS revisions or SP guidance not in R2 primary register
- ePrint / conference papers on hybrid deployments, Falcon/Dilithium ops, or SLH-DSA practice published after R2 freeze
- Corrected / conflicting threads with primary passages (Stage C material may overlap only after Stage B seal)

## 4. Explicit non-action this slice

- No `holdout/` directory created under this pack  
- No new `sealed-holdout-labels.json`  
- No claim that redesign alone seals anything  
