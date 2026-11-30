# Cross-Finding Adversarial Tests (X1–X8)

| Scenario | Coverage | Result |
|---|---|---|
| X1 substitution + forged exact | High remediation test | PASS |
| X2 substitution + forged review | Integrity gate blocks assess/complete | PASS (covered by F1+F3) |
| X3 retraction + exact reuse | High remediation X3 | PASS |
| X4 retraction + expert review | completeExpertReview refuses retracted | PASS |
| X5 correction + parameter escalation | enrich auto-stale + ML-KEM/ML-DSA isolation | PASS (unit) |
| X6 restart + stale | Phase 1 store persistence + enrich stale flags | PASS (reload suites) |
| X7 direct persistence forgery | Service refuses COMPLETED; scope refuses EXACT | PASS (API paths) |
| X8 concurrent mutation | CAS expectedRevision retained | Accepted from Phase 1; not newly stress-tested |

Exit: `PHASE_2_HIGH_REMEDIATION_TESTS_PASS` (targeted suites)
