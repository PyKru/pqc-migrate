# Independent Review Handoff

Reviewer must:

1. Reproduce R-IRRE-01..04 against `8013b86` / `ea06838` lineage where feasible.
2. Verify this hardening tip (see git tip after merge).
3. Run `npx vitest run tests/unit/cvr/phase2-medium-residual-hardening.test.ts`.
4. Inspect `inspectCaseEvidenceAuthority`, `evaluateExpertReviewCurrency`, Option A byte path, attestation fields.
5. Attempt store COMPLETED forge, digest mismatch, claimed-identity upgrade.
6. Publish a **separate** review pack — do not rewrite this implementation status into independent verification.

Phase 3 remains unauthorized regardless of outcome.
