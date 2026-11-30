# Findings and remediation proposals

## E2E-EXP-01 — High — Integrity not on the trust path

- **Stages:** evidence integrity → inventory → exposure  
- **Repro:** E2E-02 — mutate artifact after ingest; `verifyPassiveArtifactManifest` fails; `runDiscovery` still imports mutated content as new evidence without requiring prior intact verify.  
- **Impact:** Operator may treat inventory as trusted while on-disk evidence diverges from a previously verified manifest.  
- **Remediation:** Attach `integrityStatus` to passive assets; refuse `CONFIRMED_AFFECTED` when required evidence is not `INTACT`; optionally fail closed on `discovery passive import --require-intact`.  
- **Regression:** Extend E2E-02 to assert gate behavior.  
- **Implementation status (2026-11-30):** Remediated in commit `057e76e` — see `e2e-exp-01-evidence-trust-remediation.md`. Awaiting independent reverification.

## E2E-EXP-02 — High — Certificate fingerprint merges distinct TLS services

- **Stages:** asset identity → exposure → recommendation/migration subject  
- **Repro:** E2E-18 — two endpoints, same `fingerprintSha256`, different KEX; merge to one asset; conflicts recorded but endpoint collapsed.  
- **Impact:** Wrong service-level subject for exposure/migration.  
- **Remediation:** Split certificate identity from service identity; identity key `(assetType, fingerprint, endpoint)` for tls-endpoint.  
- **Regression:** E2E-18 must yield two service assets + related certificate asset.  
- **Implementation status (2026-11-30):** Remediated in commit `5b6e661` — see `e2e-exp-02-service-identity-remediation.md`. Awaiting independent reverification.

## E2E-EXP-03 — Medium — No stale inventory handling

- **Stages:** exposure / reassessment  
- **Repro:** E2E-16 — `assessExposures` ignores `lastObservedAt` vs finding `publicationDate`.  
- **Impact:** New findings against old inventory can look current.  
- **Remediation:** Emit `missingEvidence: inventory freshness unknown/stale` when observation age exceeds policy.  
- **Regression:** E2E-16 PASS with explicit stale note.

## E2E-EXP-04 — Medium — Incomplete decision replay package

- **Stages:** replay  
- **Repro:** E2E-30 — deterministic IDs exist; sealed replay bundle absent.  
- **Remediation:** Persist decision envelopes with artifact hashes, inventory digest, rule/KB versions.  

## E2E-EXP-05 — Medium — Recommendation target fitness unchecked

- **Stages:** recommendation  
- **Repro:** E2E-22 — heuristic actions without protocol/interop fitness validation.  
- **Remediation:** Target-profile checks + force `REQUIRES_EXPERT_REVIEW` when unfit.  

## E2E-EXP-06 — Informational — Digest ≠ authenticity

Documented in integrity review; product messaging must keep this boundary.

## E2E-EXP-07 — Low — Verify-then-consume TOCTOU

Re-verify at decision time or bind inventory export to verified digest snapshot.

## E2E-EXP-08 — High — Migration assurance unbound from exposure decisions

- **Stages:** exposure → recommendation → migration assurance → verification  
- **Repro / evidence:** `migration/assurance/types.ts` and run path accept operations with only `operationId`/`runId`; no `assessmentId`/`assetId`/`findingId`; no import of intelligence exposure APIs; reassessment does not touch assurance stores. Confirmed by independent module map ([Map migration assurance binding](bc-8d5b94d6-ae93-5436-952f-b6c6fdfcaacf)).  
- **Impact:** A cryptographically well-bound migration can still target material unrelated to the assessed asset/finding. “Successfully migrated” ≠ “the exposure was remediated.”  
- **False negative implication:** Operators may close findings based on an unrelated successful operation.  
- **Remediation:** Require `exposureAssessmentId` + `assetId` (+ optional `findingId`) on assurance evidence; verify subject digests against the inventory asset referenced by that assessment; refuse durable-commit success without binding.  
- **Regression:** New E2E case — migration without assessment IDs fails closed; migration with mismatched asset binding fails verify.  
- **Implementation status (2026-11-30):** Remediated as track **E2E-EXP-03** in commit `fac139f` — see `e2e-exp-03-assessment-migration-binding.md`. Awaiting independent reverification.
