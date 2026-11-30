# CVR-01 Domain Model (Phase 1)

**Status:** `PHASE_1_RESIDUAL_REMEDIATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`  
(See [phase-1-residual-remediation-report.md](./phase-1-residual-remediation-report.md).)  
**Module:** `cvr/`  
**Schema:** `CVR_DOMAIN_SCHEMA_VERSION = 1.0.0`  
**Package:** `0.1.0`  

Phase 1 establishes durable entities, identities, relationships, and persistence. It does **not** implement research extraction, exposure matching, risk scoring engines, hybrid planners, migration execution, or CLI.

---

## Entities

| Entity | ID prefix | Role |
|---|---|---|
| `VulnerabilityResponseCase` | `cvr-case-` | Top-level lifecycle container |
| `VulnerabilityDisclosure` | `cvr-disc-` | Immutable disclosure identity (content digest) |
| `CryptographicClaim` | `cvr-claim-` | Normalized technical assertion |
| `ResearchAssessment` | `cvr-ra-` | Versioned evaluation of a claim |
| `CryptographicScope` | `cvr-scope-` | Exact primitive/parameter/implementation scope |
| `ExposureAssessment` | `cvr-exp-` | Claim↔asset relationship (reuses exposure state vocabulary) |
| `RiskAssessment` | `cvr-risk-` | Organizational consequence dimensions (separate from confidence) |
| `MigrationRecommendation` | `cvr-rec-` | Cryptographically specific recommendation stub |
| `ResponsePlan` | `cvr-plan-` | Grouped recommendations + approval |
| `ResponseOperation` | `cvr-op-` | Bound operation intent; `assuranceRunReference` only |
| `ValidationResult` | `cvr-val-` | Independent validation outcome record |
| `DecisionHistoryEntry` | `cvr-hist-` | Append-only hash-chained history |

Optional foreign keys (`intelligenceFindingId`, `intelligenceAssessmentId`, `intelligenceRecommendationId`, integrity/custody reference arrays) are **references** for Phase 2–4 integration — Phase 1 does not populate them from engines.

---

## Identity rules

1. IDs are assigned once and never regenerated for an existing record.  
2. Disclosure content identity = SHA-256 of ingested bytes (`contentDigest`). Duplicate content within a case returns the existing disclosure.  
3. Unavailable source bytes use `retrievalStatus: unavailable` and empty digest (not auto-merged).  
4. Cross-case substitution of entities is rejected (`CROSS_CASE_ISOLATION`).  
5. Parent-child relationships are validated before attach (missing parent → `MISSING_RELATIONSHIP`).

---

## Exposure states

Reuse intelligence vocabulary exactly:

`CONFIRMED_AFFECTED` · `POTENTIALLY_AFFECTED` · `NOT_AFFECTED_BY_THIS_FINDING` · `UNKNOWN` · `REQUIRES_EXPERT_REVIEW`

Phase 1 may store these states when provided by callers/tests; it does not compute them.

---

## Assurance / trust references (not reimplemented)

| Concern | Phase 1 behavior |
|---|---|
| Evidence integrity | `integrityVerificationReferences: string[]` on exposures / validations |
| Inventory custody | `custodyReferences: string[]` |
| Migration assurance | `ResponseOperation.assuranceRunReference` |
| Boundaries | Case carries INV-CUST + E2E `VERIFIED_WITH_LIMITATIONS` notices |

---

## Public API

```ts
import { CvrCaseStore, CvrCaseService } from "../cvr";

const store = new CvrCaseStore(rootDir);
const svc = new CvrCaseService(store);
```

Primary methods: `createCase`, `transition`, `ingestDisclosure`, `addClaim`, `addResearchAssessment`, `addScope`, `addExposureAssessment`, `addRiskAssessment`, `addRecommendation`, `addResponsePlan`, `setPlanApproval`, `supersedePlan`, `addOperation`, `addValidation`, `getCase`.

See [case-state-machine.md](./case-state-machine.md) for transitions.
