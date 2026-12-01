# BENCH-02-R2 Evaluation Protocol

**Freeze file:** `evaluation-protocol.freeze.json`  
**Product baseline:** `944612e66ba69ae9fc86ec8150266f7699b35a7b`  
**Schema:** `cri-srm-1.6.0` (unchanged)

## 1. Pre-registered order

1. Author primary cases + provisional labels + sealed holdout labels  
2. Write `evaluation-protocol.freeze.json` stating baseline + no human gold  
3. Hash artifacts into `SHA256SUMS.json`  
4. **Only then** import baseline and execute  
5. Write `case-results.json` / `metrics.json` without modifying gold

## 2. Splits

| Split | Use |
|---|---|
| DEVELOPMENT | Primary tuning-visible set for comparator design & platform run |
| HOLDOUT | Sources reserved (FIPS 205, ePrint 2025/2195, 2026/279, NoMod); reported separately |

Holdout labels live in `holdout/sealed-holdout-labels.json` with imperfect custody disclosure (`holdout-governance.md`).

## 3. What is scored

- Platform outcomes vs **PROTOCOL_PROVISIONAL** labels  
- Fair comparator predictions on the same annotated fields  
- Development and holdout **separately**  
- **No** mixing with BENCH-02 synthetic fixture headline scores  

## 4. Critical error definition

Platform `CONFIRMED_APPLICABILITY` when provisional gold forbids confirmation → critical false confirmation; each instance must be listed.

## 5. Non-goals

Product changes, schema changes, CRI-00 disposition, Phase 3, BENCH-03/04.
