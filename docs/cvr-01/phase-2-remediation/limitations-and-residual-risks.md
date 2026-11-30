# Limitations and Residual Risks

- TOCTOU between integrity read and concurrent privileged writer — not eliminated.
- Reviewer identity is local attestation only (no IdP).
- EXACT for non-practical categories still requires `exactScopeAuthorizedByAssessment`; practical also needs completed review.
- Medium F-P2-07 partially mitigated (confidence capped for unsupported/unknown-parameter); not a full evidence-gated confidence model.
- Full monorepo `npm test` not executed this pass.
- Original independent review verdict at `10017a9` preserved; findings not rewritten.
