# Migration recommendation review

## Traceability (E2E-21 PASS)

`generateRecommendations` links:

- `findingId`  
- `assetId`  
- `exposureAssessmentId`  
- action, rationale, priority  
- `prerequisites`, `verificationRequirements`, `rollbackConsiderations`

Sample RSA TLS deprecation → `reissue-certificates` with verification criteria present.

## Gaps

| ID | Issue | Severity |
|----|-------|----------|
| E2E-EXP-05 | No cryptographic fitness checker for proposed targets (algorithm suitability, hybrid necessity, protocol constraints) | Medium (E2E-22 PARTIAL) |
| — | Recommendations do not automatically attach integrity verification status of source evidence | Medium |
| — | Success criteria are textual, not executable harnesses tied to the same asset identity | Medium |

Blind family-level replacement is partially mitigated by exposure gating, but recommendation templates remain heuristic.
