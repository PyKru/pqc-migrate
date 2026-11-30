# F2-HIGH-02 — Claim Scope Authority

**Status (implementation):** remediated — awaiting independent reverification

## Fix

- Extraction cannot forge COMPLETED review; practical assertions force REQUIRED review.
- `assessTechnicalScope` refuses caller `EXACT` without `exactScopeAuthorizedByAssessment` + non-stale assessment; practical impact also requires current completed expert review.
- Infer path: practical STRUCTURALLY_EXTRACTED → `REQUIRES_EXPERT_REVIEW` / `requires_expert_review` (not EXACT/affected).
- ML-DSA-44/65/87 sibling isolation added in normalize.

## Tests

High remediation F2 cases; probe P-R2-01 / P-R3-01.
