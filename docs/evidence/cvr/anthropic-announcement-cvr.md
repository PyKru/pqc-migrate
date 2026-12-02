# Emergency CVR — Anthropic announcement exercise

> SYNTHETIC / SECONDARY exercise. Does **not** claim Anthropic broke a deployed algorithm.

## Executive brief
- Exercise: Anthropic announcement — Emergency CVR exercise
- Sources preserved: 5; secondary/no-claim: 2
- Actionable findings after claim verification: 2
- Exposure: confirmed=0, potential=2, expert=0, unknown=0, not-affected=1
- Strategy[finding-hawk-prior-cryptanalysis]: role=signature kind=expert-review-before-change — Signature-scheme finding requires expert confirmation before trust-chain changes.
- Strategy[finding-synth-mlkem-margin]: role=kem kind=hybrid-kem-while-investigating — For a post-quantum key-establishment weakness under investigation, a hybrid KEM (classical + alternate/stronger PQ) may be appropriate while research continues.
- Qualification: INV-CUST store IR **PASS_WITH_LIMITATIONS** (L-INV-CUST-IR retained; not enterprise/A1 complete); E2E exposure verdict remains VERIFIED_WITH_LIMITATIONS.
- Platform role: organizational response to cryptographic discovery — not proof of attack validity.

## Stages
### intelligence-intake — completed
Ingested 5 document(s); preserved 5; skipped 3 for claim extraction.

### cryptographic-claim-verification — completed_with_uncertainty
Verified 2 claim(s) with role separation; uncertainty retained where appropriate.

### enterprise-exposure-mapping — completed
Mapped 3 exposure row(s) across 3 asset(s).

### risk-and-migration-planning — completed_with_uncertainty
Generated 3 recommendation(s); 1 high-attention asset(s) by exposure×criticality (urgency ≠ scientific proof).

### hybrid-and-replacement-strategy — completed
Selected 2 primitive-class-aware strategy(ies); universal hybrid forbidden.

### controlled-migration — not_authorized
Emitted 3 authorize-gated migration intent(s); autoExecute=false.

### independent-validation-and-reassessment — completed
Reassessment produced 0 transition(s); findings=2.

## Strategies
- **finding-hawk-prior-cryptanalysis** role=`signature` kind=`expert-review-before-change`
  - prohibition: Never recommend enabling hybrid cryptography as a universal fix for every cryptographic finding.
  - prohibition: Do not treat CIRG formation, secondary news, or rumor cycles as proof that a deployed algorithm is broken.
  - prohibition: A hybrid KEM does not remediate a signature vulnerability.
- **finding-synth-mlkem-margin** role=`kem` kind=`hybrid-kem-while-investigating`
  - prohibition: Never recommend enabling hybrid cryptography as a universal fix for every cryptographic finding.
  - prohibition: Do not treat CIRG formation, secondary news, or rumor cycles as proof that a deployed algorithm is broken.
  - prohibition: Hybrid KEM is transition-only and algorithm-specific — not a blanket estate policy.

## Assurance boundaries (unchanged)
- INV-CUST: store IR **`PASS_WITH_LIMITATIONS`** (6a09229, c25e660; tip disposition `docs/assurance/inventory-custody/independent-review.md`)
- E2E exposure-decision: `VERIFIED_WITH_LIMITATIONS`

## Limitations
- CVR manages organizational response to a cryptographic finding; it does not prove a mathematical attack is valid.
- CVR does not invent proven replacement algorithms — only maps to known knowledge-base alternatives.
- Secondary reporting / news / CIRG formation notices are preserved but cannot confirm a break.
- Hybrid KEM is never a universal fix; signature findings require signature-path remediation.
- Controlled migration intents are decision-support only — authorize-gated, never auto-executed.
- INV-CUST remains **PASS_WITH_LIMITATIONS** (not unqualified VERIFIED / enterprise custody / A1 complete) — not silently promoted.
- Broader E2E exposure-decision assurance remains VERIFIED_WITH_LIMITATIONS.
- No FIPS validation, certification, or production-readiness claim is made.