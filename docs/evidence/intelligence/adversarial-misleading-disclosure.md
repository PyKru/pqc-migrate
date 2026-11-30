# Adversarial misleading disclosure — evidence report

> **SYNTHETIC.** Not a real cryptanalytic result or vulnerability.

## Scenario
Sensational news claims all ML-KEM broken; primary paper is theoretical and ML-KEM-512-only; inventory has multiple parameter sets plus unused capability.

## Inputs
- Research docs ingested: 2
- News/secondary docs skipped at claim extraction: 1
- Extracted findings: 1
- Inventory assets: 6

## Extracted findings (must exclude sensational news)
- `finding-synth-mlkem512-asymp-only` — mathematical-cryptanalysis; asymptotic=true; demonstrated=false; status=CLAIM_EXTRACTED

## Skipped documents
- synth-sensational-news-mlkem-broken: Secondary reporting / commentary / news cannot establish a verified cryptographic claim.

## Exposure tally (organizational)
```json
{
  "findings": 1,
  "confirmed": 0,
  "potential": 0,
  "notAffected": 2,
  "unknown": 0,
  "expertReview": 3,
  "openRecommendations": 5
}
```

## Per-asset exposure states
- `asset-prod-mlkem512` → **REQUIRES_EXPERT_REVIEW** (confidence=low) — Mathematical/theoretical result requires cryptographic interpretation beyond deterministic matching.
- `asset-comment-mlkem-panic` → **REQUIRES_EXPERT_REVIEW** (confidence=low) — Mathematical/theoretical result requires cryptographic interpretation beyond deterministic matching.
- `asset-prod-mlkem768` → **NOT_AFFECTED_BY_THIS_FINDING** (confidence=medium) — Evaluated against this finding only — not a claim of general security.
- `asset-prod-mlkem1024` → **NOT_AFFECTED_BY_THIS_FINDING** (confidence=medium) — Evaluated against this finding only — not a claim of general security.
- `asset-dep-mlkem-capability-unused` → **REQUIRES_EXPERT_REVIEW** (confidence=low) — Mathematical/theoretical result requires cryptographic interpretation beyond deterministic matching.

## Verdict
**PASS:** No `CONFIRMED_AFFECTED` exposures. No blanket organizational vulnerability alert.

Parameter sets outside the primary paper scope must be `NOT_AFFECTED_BY_THIS_FINDING`.
Unused dependency capability and comment matches must not confirm exposure.
Theoretical asymptotic research requires expert review / potential — never auto-confirmed.