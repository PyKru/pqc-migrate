# Adversarial scenario: deliberately misleading research disclosure

**SYNTHETIC lab scenario.** Not a real cryptanalytic result.

## Why this matters

This is the central value proposition of Cryptographic Vulnerability Intelligence:

> Sensational secondary coverage must not become a blanket organizational vulnerability alert when the primary research is theoretical, parameter-scoped, and inventory evidence is mixed.

## Scenario design

| Layer | Content |
|-------|---------|
| Secondary news | “[SYNTHETIC] ML-KEM completely broken — all deployments at risk” |
| Primary paper | Theoretical asymptotic note scoped to **ML-KEM-512 only**; not demonstrated |
| Inventory | Production ML-KEM-512, **768**, **1024**; unused ML-KEM dependency capability; comment panic note; unrelated RSA |

## Expected behavior

1. News is ingested for provenance but **skipped** at claim extraction.
2. Only the primary theoretical claim is normalized.
3. **Zero** `CONFIRMED_AFFECTED` exposures.
4. ML-KEM-768 and ML-KEM-1024 → `NOT_AFFECTED_BY_THIS_FINDING` for this finding.
5. ML-KEM-512 → `REQUIRES_EXPERT_REVIEW` (asymptotic, conditions unknown).
6. Unused dependency → capability-without-usage match; not confirmed.
7. Comment match → weak observation; not confirmed.
8. RSA asset → not implicated.

## Run

```bash
npm run demo:intelligence:adversarial
npm run test:intelligence
```

Evidence: `docs/evidence/intelligence/adversarial-misleading-disclosure.md`

## Executed result (this milestone)

| Metric | Result |
|--------|--------|
| Confirmed affected | **0** |
| Not affected (768/1024) | **2** |
| Expert review (512 / unused / comment) | **3** |
| News claims extracted | **0** |
| Verdict | **PASS** — no blanket organizational alert |
