# F2-HIGH-01 — Artifact Integrity Fail-Closed

**Status (implementation):** remediated — awaiting independent reverification

## Fix

- `cvr/research/integrity-gate.ts` — `evaluateDisclosureArtifactIntegrity`, `assertArtifactIntactForConsumption`, dependent invalidation
- Wired into `extractClaimsFromDisclosure`, `assessClaim`, `assessTechnicalScope`, `completeExpertReview`, `runResearchPipeline`
- Statuses: INTACT / MISSING / MODIFIED / TRUNCATED / SUBSTITUTED / UNAVAILABLE / SYMLINK_REFUSED / PATH_UNSAFE

## Residual race

Between `lstat`/`read` and a concurrent writer with filesystem privileges, a TOCTOU window remains. Not claimed eliminated. Privileged store rewrite remains a Phase 1 limitation.

## Tests

`tests/unit/cvr/phase2-high-remediation.test.ts` F1 / X1 cases; probes P-R1-02.
