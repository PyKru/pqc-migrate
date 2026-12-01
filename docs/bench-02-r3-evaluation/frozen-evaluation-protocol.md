# BENCH-02-R3 Frozen Evaluation Protocol

**Protocol ID:** `bench-02-r3-protocol-v1.0.0`  
**Frozen at:** see `frozen-evaluation-protocol.json`  
**Product baseline (pinned, unmodified):** `944612e66ba69ae9fc86ec8150266f7699b35a7b`  
**Independent evaluation execution:** **DEFERRED**

## 1. Preconditions for execution (unmet)

Independent platform evaluation under R3 may start only when **all** are true:

1. ≥1 (preferably 2) enrolled independent human reviewers per decision-critical case  
2. Independent gold labels frozen and hashed  
3. Holdout custody rated `SEALED` with dual control **or** explicit `NON_HOLDOUT_QUALIFIED` evaluation mode approved  
4. This protocol + baseline remain unchanged after label freeze  

**Current state:** preconditions 1–3 unmet → **no R3 independent evaluation run**.

## 2. What R3 does instead

- Document reviewer recruitment + blocker  
- Refuse simulated humans  
- Classify holdout as `NOT_SEALED`  
- Freeze this deferred protocol and baseline pin  
- Preserve R2 provisional `case-results.json` / `metrics.json` as **historical comparison only**  
- Do not retune product or rewrite historical verdicts  

## 3. When preconditions clear (future)

1. Hash independent gold + protocol  
2. Run unmodified `944612e` (or newly authorized baseline) without label peeking during scoring  
3. Recompute metrics; separate primary vs synthetic  
4. Investigate every critical false confirmation  
5. Publish under a new versioned directory (e.g. R4), leaving R3 blocker record intact  

## 4. Authorization boundaries (reaffirmed)

No product-code changes; no CRI-00 / Phase 3 / BENCH-03 / BENCH-04; no production migration.
