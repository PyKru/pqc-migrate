# Migration assurance connection review

## Verified (via existing assurance suites)

| Control area | Evidence |
|--------------|----------|
| Evidence digest / substitution resistance | `npm run test:assurance:p0` **7/7** (E2E-23) |
| Interruption / containment | `npm run test:assurance:p0-1` **19/19** (E2E-24) |
| Policy / algorithm binding adversarial cases | Existing migration assurance adversarial docs/tests |

## Binding question

> Is the assessed asset the same subject that is migrated and verified?

**No enforced join.** Follow-up code inspection ([Map migration assurance binding](bc-8d5b94d6-ae93-5436-952f-b6c6fdfcaacf)) confirmed:

- Migration assurance evidence schemas use `operationId` / `runId` (UUID-defaulted).
- **Zero** `assessmentId` / `assetId` / `findingId` fields in `migration/assurance/types.ts`.
- `migration/**` does not import intelligence exposure types; the orchestrator has **no** exposure gate.
- Intelligence `reassessAgainstInventory` preserves assessment history but does **not** invalidate assurance stores.

Intelligence recommendations *do* carry `assetId` + `exposureAssessmentId`, but migration assurance will run without them. Assessed-asset identity **can** diverge from migrated material. Operation-local authenticity (hashes, HMAC, policy, containment, durable commit) remains strong — that is a different property.

Finding: **E2E-EXP-08** (High) in `findings-and-remediation.md`.

## Prior tracks remain separate

- SEM semantics  
- PASS-ADV-15 integrity  
- Migration P0/P0.1 assurance  
- Exposure↔migration subject binding (open)

Do not merge their verdicts.
