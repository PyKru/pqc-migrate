# Trust-boundary remediation — final engineering report

**Status:** `IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`  
**Package version:** `0.1.0` (unchanged)  
**Independent reverification:** **not yet performed**  
**Prior E2E review verdict:** remains `VERIFIED_WITH_LIMITATIONS` until a fresh independent review

## 1. Executive summary

Three High trust-boundary gaps from the end-to-end exposure decision review were remediated on `main` as separable commits:

| Track | Finding | Commit |
|---|---|---|
| E2E-EXP-01 | Evidence integrity not on decision trust path | `057e76e` |
| E2E-EXP-02 | Certificate fingerprint collapsed TLS services | `5b6e661` |
| E2E-EXP-03 | Migration unbound from assessment/asset/finding (review id E2E-EXP-08) | `fac139f` |

Cross-track demo/tests and this report land in a follow-up docs/integration commit.

## 2. Baseline

| Item | Value |
|---|---|
| Branch | `main` |
| Pre-implementation HEAD | `00db7c7` |
| Node.js | v22.23.4 |
| npm | 10.9.9 |
| Package | `0.1.0` |
| Full suite before | 311/311 |
| Passive | 35 |
| Intelligence | 13 |
| Assurance | 12 |

## 3. Original High findings

1. **E2E-EXP-01** — PASS-ADV-15 verify existed; `assessExposures` could still issue decisive states without `INTACT` evidence.
2. **E2E-EXP-02** — `computeAssetId` fingerprint dominance merged distinct TLS services.
3. **E2E-EXP-08 / track E2E-EXP-03** — migration assurance had no `assessmentId`/`assetId`/`findingId` join.

## 4. E2E-EXP-01 implementation

- `createVerifiedArtifactSnapshot` — single open + hash; consume `bytes`/`sha256` (TOCTOU-safe).
- `intelligence/evidence-trust.ts` + `assessExposures` integrity gate.
- Decisive states (`CONFIRMED_AFFECTED`, `NOT_AFFECTED_BY_THIS_FINDING`) fail closed → `UNKNOWN` when passive evidence is not `INTACT`.
- `ExposureAssessment.evidenceTrust` lineage.

Doc: `e2e-exp-01-evidence-trust-remediation.md`  
Tests: `npm run test:e2e-exp-01` → 10/10

## 5. E2E-EXP-02 implementation

- `tls-endpoint` identity: endpoint + environment (not fingerprint).
- `certificate` identity: fingerprint + environment.
- Passive observations emit companion certificate assets + `relatedAssetIds`.
- Rotation preserves service id; fingerprint change recorded.

Doc: `e2e-exp-02-service-identity-remediation.md`  
Tests: `npm run test:e2e-exp-02` → 5/5

## 6. E2E-EXP-03 implementation

- Required `AssuranceSubjectBinding` on new operations.
- Mirrored on evidence + manifest; verify checks expected IDs.
- Resume/rollback preserve binding; substitution rejected.
- `authorizeFromRecommendation` rejects cross-links.

Doc: `e2e-exp-03-assessment-migration-binding.md`  
Tests: `npm run test:e2e-exp-03` → 9/9

## 7. Cross-track architecture

```text
Passive TLS telemetry (two services, shared cert)
  → ingest + hash + verified snapshot
  → distinct service identities + certificate relationship
  → inventory
  → finding match + assessExposures(with integrity)
  → recommendation
  → authorizeFromRecommendation → subjectBinding
  → runAssuranceMigration → verifyAssuranceStore
  → negative: mutation → UNKNOWN; asset substitution → verify fail
```

## 8. New adversarial / track tests

| Suite | Command | Result |
|---|---|---|
| E2E-EXP-01 | `npm run test:e2e-exp-01` | 10 passed |
| E2E-EXP-02 | `npm run test:e2e-exp-02` | 5 passed |
| E2E-EXP-03 | `npm run test:e2e-exp-03` | 9 passed |
| Cross-track | `npm run test:e2e-exposure-trust-boundary` | 1 passed |

## 9. Existing regression results

| Suite | Result |
|---|---|
| `test:passive-network` | 35/35 |
| `test:intelligence` | 23/23 (was 13; +10 trust-boundary) |
| `test:assurance` | 12/12 |
| `test:assurance:adversarial` | 18/18 |
| `test:assurance:p0` | 7/7 |
| `test:assurance:p0-1` | 19/19 |

SEM-01/SEM-02, PASS-ADV-15 CLI semantics, and P0/P0.1 controls were not merged into a single verdict and remain separately green under the suites above.

## 10. Full-suite results

```text
npm test
Test Files  56 passed (56)
Tests       336 passed (336)
```

(Previously 311; net +25 tests from this milestone.)

## 11. Demo results

```text
npm run demo:e2e-exposure-trust-boundary
→ DEMO PASS
```

Steps: intact artifact, distinct services, scoped exposure, traceable recommendation, bound migration, intended verify, reject asset substitution, reject mutated artifact.

## 12. Documentation changes

Under `docs/assurance/end-to-end-exposure-decision/`:

- `e2e-exp-01-evidence-trust-remediation.md`
- `e2e-exp-02-service-identity-remediation.md`
- `e2e-exp-03-assessment-migration-binding.md`
- `trust-boundary-remediation-final-report.md` (this file)

## 13. Commit hashes

| Commit | Subject |
|---|---|
| `057e76e` | fix(e2e-exp-01): enforce passive artifact integrity on exposure decisions |
| `5b6e661` | fix(e2e-exp-02): separate TLS service identity from certificate fingerprint |
| `fac139f` | fix(e2e-exp-03): bind migration assurance to assessment/asset/finding |
| `becfffb` | docs/demo/cross-track suite + final report |
| `9e71cd6` | docs tip pin for independent reverification |

**Tip for independent reverification:** `9e71cd68e4932a2c61691e7eb58a89352ef77df4`

## 14. Compatibility impact

- **Additive** fields: `evidenceTrust` on assessments; `subjectBinding` on assurance evidence/manifest.
- **Breaking for callers:** `runAssuranceMigration` now requires `subjectBinding` (lab helper provided).
- **Identity formula change** for `tls-endpoint` assets — historical inventories are not rewritten.
- Public package version remains `0.1.0`.

## 15. Remaining limitations

- Medium findings from the prior review (stale inventory, sealed replay, recommendation fitness) are **out of scope** for this milestone.
- Digest match ≠ sensor authenticity (unchanged PASS-ADV-15 boundary).
- `assetSubjectSha256` on migration binding is optional, not mandatory.
- Passive telemetry environment often defaults to `"unknown"`.
- NAT/LB backend identity remains intentionally ambiguous.
- Forged caller-supplied `INTACT` integrity rows without verified snapshots are not independently attested.

## 16. Explicit statement

**Independent reverification has not yet occurred.**  
Do not upgrade `VERIFIED_WITH_LIMITATIONS` based on this implementation alone. The next milestone is a fresh independent review against the remediation tip commit.
