# E2E-EXP-03 — Assessment / asset / finding → migration binding

**Status:** Implemented (implementation track — independent reverification not yet performed)  
**Maps to review finding:** E2E-EXP-08 (High) — migration assurance unbound from exposure decisions  
**Package:** `0.1.0`

> Note: The independent E2E review numbered this gap as **E2E-EXP-08**. This remediation track uses the skill’s track id **E2E-EXP-03**.

## Original defect

Migration assurance evidence carried only `operationId` / `runId`. A cryptographically authentic migration could succeed without any link to the exposure assessment, asset, or finding that supposedly justified it.

## Root cause

Assurance subsystem was designed for operation-local authenticity (hashes, HMAC, durable commit) without an intelligence join.

## Relationship schema

```text
Finding ──► ExposureAssessment (assessmentId, assetId, findingId)
                │
                ▼
         MigrationRecommendation (exposureAssessmentId, assetId, findingId)
                │
                ▼ authorizeFromRecommendation()
         AssuranceSubjectBinding
                │
                ▼
         AssuranceOperationEvidence.subjectBinding
         AssuranceRunManifest.subjectBinding
                │
                ▼
         verifyAssuranceStore({ expectedAssessmentId, expectedAssetId, … })
```

### Required fields

`AssuranceSubjectBinding`:

- `assessmentId` (required)
- `assetId` (required)
- `findingId` (`string | null` — null must be explicit when not finding-driven)
- `recommendationId` (optional)
- `assetSubjectSha256` (optional)
- `boundAt` (required)
- `synthetic` (optional lab marker)

## Immutability rules

- New operations require `subjectBinding` (fail closed).
- Resume must reuse persisted binding; substituted binding throws `AssuranceSubjectBindingError`.
- Manifest mirrors evidence binding; verify requires fingerprints to match.
- Verify rejects expected assessment/asset/finding mismatches (`input_rejected`).
- Successful migration of asset A cannot verify as closing assessment for asset B.

## Recovery

Rollback/resume preserve the original `subjectBinding` from durable evidence. Binding is not rewritten during crash recovery.

## Tests

`tests/integration/migration-assurance-subject-binding.test.ts`  
Existing P0 / P0.1 / adversarial suites updated to supply `labSubjectBinding()`.

## Limitations

- Binding proves identifier continuity, not that the migrated cryptographic material equals the inventory observation bytes (optional `assetSubjectSha256` is available but not yet mandatory).
- Historical stores created before this change lack `subjectBinding` and will fail verify under `requireSubjectBinding` (default true).
- Independent reverification of this track has not occurred.
