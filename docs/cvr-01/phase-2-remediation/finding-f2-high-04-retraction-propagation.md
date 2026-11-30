# F2-HIGH-04 — Retraction Propagation

**Status (implementation):** remediated — awaiting independent reverification

## Fix

- `CvrCaseService.enrichDisclosure` auto-marks dependent assessments/scopes `stale=true` when `correctionStatus` becomes retracted/corrected/superseded (same CAS transaction + history).
- `assessClaim` / `assessTechnicalScope` / `completeExpertReview` refuse retracted/corrected/superseded disclosures.

## Tests

High remediation F4 / X3; probe P-R5-01.
