# Threat Model Delta

New / strengthened invariants:

1. Point-of-use artifact integrity is required for extract/assess/scope.
2. Extracted claims are assertions; EXACT practical scope requires assessment authorization + completed expert review.
3. COMPLETED expert review requires attributable review record via `completeExpertReview` (local attestation only — no IdP).
4. Retraction/correction/supersession on enrichDisclosure auto-stales dependent assessments/scopes.

Unchanged: authenticity ≠ validity ≠ exposure; Phase 1 store-boundary hash-chain limitation; no Phase 3.
