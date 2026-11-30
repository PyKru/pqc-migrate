# Accuracy and limitations

## What v1 does well

- Separates research provenance from exposure conclusions
- Distinguishes parameter sets and observation evidence quality
- Fails closed on weak research or weak inventory
- Preserves reassessment history

## Known limitations

- Remote NIST/CISA/NVD/IACR adapters are registered but not enabled
- No PDF/HTML scraping — JSON fixtures only
- Knowledge base is a curated starter set, not exhaustive cryptanalysis coverage
- Assumption-level matches never prove practical breaks
- No automatic expert review workflow UI
- Synthetic demo findings are fictional and must stay labeled
- Does not claim FIPS validation, certification, or production readiness

## Accuracy posture

Prefer under-claiming. A missed confirmation that surfaces as `POTENTIALLY_AFFECTED` / `REQUIRES_EXPERT_REVIEW` is preferable to a false `CONFIRMED_AFFECTED`.
