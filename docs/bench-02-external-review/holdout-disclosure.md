# Holdout Disclosure

## Status

**NOT_SEALED**

Inherited from BENCH-02-R2/R3:

- Custody tag: `OPERATOR_SEALED_IMPERFECT`  
- R3 integrity classification: `NOT_SEALED`  
- Must **not** be described as sealed  

## What “Pool B” means in this packet

Nine cases are tagged `POOL_B_HOLDOUT_CANDIDATE` in `blinded-cases.json`. That tag means they were **reserved as holdout candidates** in R2 (sources: FIPS 205, ePrint 2025/2195, ePrint 2026/279, NoMod). It does **not** mean dual-control escrow or operator blindness during R2 authorship.

## Implication for external review

| Activity | Allowed? |
|---|---|
| Ask reviewers to label Pool A and/or Pool B | Yes |
| Claim sealed-holdout generalization from R2 | **No** |
| Upgrade to sealed holdout later | Only with new dual-control custody + fresh label escrow (separate engagement) |

## Hashes (R2 holdout artifacts; unmodified)

See `docs/bench-02-r3-evaluation/holdout-integrity-manifest.md` for verified SHA-256 values of the R2 holdout label file and primary cases file.

BENCH-02-HOLDOUT re-verification (still `NOT_SEALED`): `docs/bench-02-holdout-remediation/legacy-holdout-integrity.json`.
