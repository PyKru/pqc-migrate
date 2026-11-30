# Executive impact report (wave 1 — pre-correction)

> **SYNTHETIC DEMONSTRATION** — findings and the Acme Crypto Estate inventory are fictional.

## What was disclosed?
- **[SYNTHETIC] Decapsulation check omitted in libpqclite < 0.9.0 (ML-KEM-768 only)** (implementation-vulnerability, status=CLAIM_EXTRACTED, confidence=medium)
- **[SYNTHETIC] Asymptotic MLWE lattice reduction improvement (theoretical)** (mathematical-cryptanalysis, status=CLAIM_EXTRACTED, confidence=medium)
- **[SYNTHETIC] Deprecate RSA-2048 for new public TLS server certificates** (standards-deprecation, status=CLAIM_EXTRACTED, confidence=medium)

## Organizational impact (this finding set only)
- Confirmed affected: 1
- Potentially affected: 6
- Not affected by matched findings: 1
- Unknown: 0
- Requires expert review: 6

## Top open recommendations
- [high] replace-algorithm → asset `asset-tls-rsa2048-prod` — Finding: [SYNTHETIC] Deprecate RSA-2048 for new public TLS server certificates. Exposure state: CONFIRMED_AFFECTED. Confirmed exposure on production internet-fa…
- [none] no-immediate-change → asset `asset-impl-mlkem1024` — Finding: [SYNTHETIC] Decapsulation check omitted in libpqclite < 0.9.0 (ML-KEM-768 only). Exposure state: NOT_AFFECTED_BY_THIS_FINDING. Not affected by this fin…
- [monitor] upgrade-dependency → asset `asset-unused-dep-mlkem` — Finding: [SYNTHETIC] Decapsulation check omitted in libpqclite < 0.9.0 (ML-KEM-768 only). Exposure state: POTENTIALLY_AFFECTED. Potential exposure with incomple…
- [monitor] upgrade-implementation → asset `asset-hybrid-kex` — Finding: [SYNTHETIC] Decapsulation check omitted in libpqclite < 0.9.0 (ML-KEM-768 only). Exposure state: POTENTIALLY_AFFECTED. Potential exposure with incomple…
- [monitor] upgrade-implementation → asset `asset-comment-mlkem` — Finding: [SYNTHETIC] Decapsulation check omitted in libpqclite < 0.9.0 (ML-KEM-768 only). Exposure state: POTENTIALLY_AFFECTED. Potential exposure with incomple…
- [medium] obtain-expert-review → asset `asset-dep-mlkem768` — Finding: [SYNTHETIC] Asymptotic MLWE lattice reduction improvement (theoretical). Exposure state: REQUIRES_EXPERT_REVIEW. Expert cryptographic review needed bef…
- [monitor] upgrade-dependency → asset `asset-dep-mlkem768` — Finding: [SYNTHETIC] Decapsulation check omitted in libpqclite < 0.9.0 (ML-KEM-768 only). Exposure state: POTENTIALLY_AFFECTED. Potential exposure with incomple…
- [medium] obtain-expert-review → asset `asset-comment-mlkem` — Finding: [SYNTHETIC] Asymptotic MLWE lattice reduction improvement (theoretical). Exposure state: REQUIRES_EXPERT_REVIEW. Expert cryptographic review needed bef…

## Trust boundaries
- News/commentary was skipped and cannot confirm vulnerabilities.
- Confidence ≠ priority; theoretical MLWE claims require expert review.
- Parameter-set mismatches yield NOT_AFFECTED_BY_THIS_FINDING for that finding.
- No automatic migration was performed.

---

# Executive impact report (wave 2 — after correction/retraction)

> **SYNTHETIC DEMONSTRATION** — findings and the Acme Crypto Estate inventory are fictional.

## What was disclosed?
- **[SYNTHETIC] Corrected MLWE note — authors analyze only category-3 margins** (security-margin-reassessment, status=CLAIM_EXTRACTED, confidence=medium)
- **[SYNTHETIC] Deprecate RSA-2048 for new public TLS server certificates** (standards-deprecation, status=CLAIM_EXTRACTED, confidence=medium)

## Organizational impact (this finding set only)
- Confirmed affected: 1
- Potentially affected: 12
- Not affected by matched findings: 6
- Unknown: 0
- Requires expert review: 0

## Top open recommendations
- [none] no-immediate-change → asset `asset-dep-mlkem768` — Finding: [SYNTHETIC] Decapsulation check omitted in libpqclite < 0.9.0 (ML-KEM-768 only). Exposure state: NOT_AFFECTED_BY_THIS_FINDING. Not affected by this fin…
- [monitor] monitor-pending-research → asset `asset-unused-dep-mlkem` — Finding: [SYNTHETIC] Asymptotic MLWE lattice reduction improvement (theoretical). Exposure state: POTENTIALLY_AFFECTED. Potential exposure with incomplete evide…
- [monitor] monitor-pending-research → asset `asset-comment-mlkem` — Finding: [SYNTHETIC] Corrected MLWE note — authors analyze only category-3 margins. Exposure state: POTENTIALLY_AFFECTED. Potential exposure with incomplete evi…
- [none] no-immediate-change → asset `asset-hybrid-kex` — Finding: [SYNTHETIC] Decapsulation check omitted in libpqclite < 0.9.0 (ML-KEM-768 only). Exposure state: NOT_AFFECTED_BY_THIS_FINDING. Not affected by this fin…
- [none] no-immediate-change → asset `asset-comment-mlkem` — Finding: [SYNTHETIC] Decapsulation check omitted in libpqclite < 0.9.0 (ML-KEM-768 only). Exposure state: NOT_AFFECTED_BY_THIS_FINDING. Not affected by this fin…
- [monitor] monitor-pending-research → asset `asset-hybrid-kex` — Finding: [SYNTHETIC] Corrected MLWE note — authors analyze only category-3 margins. Exposure state: POTENTIALLY_AFFECTED. Potential exposure with incomplete evi…
- [monitor] monitor-pending-research → asset `asset-impl-mlkem1024` — Finding: [SYNTHETIC] Asymptotic MLWE lattice reduction improvement (theoretical). Exposure state: POTENTIALLY_AFFECTED. Potential exposure with incomplete evide…
- [high] replace-algorithm → asset `asset-tls-rsa2048-prod` — Finding: [SYNTHETIC] Deprecate RSA-2048 for new public TLS server certificates. Exposure state: CONFIRMED_AFFECTED. Confirmed exposure on production internet-fa…

## Reassessment transitions
- asset-hybrid-kex / finding-synth-mlwe-asymp: REQUIRES_EXPERT_REVIEW → POTENTIALLY_AFFECTED (State changed from REQUIRES_EXPERT_REVIEW to POTENTIALLY_AFFECTED.)
- asset-unused-dep-mlkem / finding-synth-libpqclite-decap: POTENTIALLY_AFFECTED → NOT_AFFECTED_BY_THIS_FINDING (State changed from POTENTIALLY_AFFECTED to NOT_AFFECTED_BY_THIS_FINDING.)
- asset-dep-mlkem768 / finding-synth-libpqclite-decap: POTENTIALLY_AFFECTED → NOT_AFFECTED_BY_THIS_FINDING (State changed from POTENTIALLY_AFFECTED to NOT_AFFECTED_BY_THIS_FINDING.)
- asset-hybrid-kex / finding-synth-libpqclite-decap: POTENTIALLY_AFFECTED → NOT_AFFECTED_BY_THIS_FINDING (State changed from POTENTIALLY_AFFECTED to NOT_AFFECTED_BY_THIS_FINDING.)
- asset-impl-mlkem1024 / finding-synth-mlwe-asymp: REQUIRES_EXPERT_REVIEW → POTENTIALLY_AFFECTED (State changed from REQUIRES_EXPERT_REVIEW to POTENTIALLY_AFFECTED.)
- asset-mldsa65-signer / finding-synth-mlwe-asymp: REQUIRES_EXPERT_REVIEW → POTENTIALLY_AFFECTED (State changed from REQUIRES_EXPERT_REVIEW to POTENTIALLY_AFFECTED.)
- asset-comment-mlkem / finding-synth-mlwe-asymp: REQUIRES_EXPERT_REVIEW → POTENTIALLY_AFFECTED (State changed from REQUIRES_EXPERT_REVIEW to POTENTIALLY_AFFECTED.)
- asset-dep-mlkem768 / finding-synth-mlwe-asymp: REQUIRES_EXPERT_REVIEW → POTENTIALLY_AFFECTED (State changed from REQUIRES_EXPERT_REVIEW to POTENTIALLY_AFFECTED.)
- asset-comment-mlkem / finding-synth-libpqclite-decap: POTENTIALLY_AFFECTED → NOT_AFFECTED_BY_THIS_FINDING (State changed from POTENTIALLY_AFFECTED to NOT_AFFECTED_BY_THIS_FINDING.)
- asset-unused-dep-mlkem / finding-synth-mlwe-asymp: REQUIRES_EXPERT_REVIEW → POTENTIALLY_AFFECTED (State changed from REQUIRES_EXPERT_REVIEW to POTENTIALLY_AFFECTED.)

## Trust boundaries
- News/commentary was skipped and cannot confirm vulnerabilities.
- Confidence ≠ priority; theoretical MLWE claims require expert review.
- Parameter-set mismatches yield NOT_AFFECTED_BY_THIS_FINDING for that finding.
- No automatic migration was performed.