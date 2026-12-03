---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-MIGRATION-02 — Lifecycle honesty (distinct machines)

There is **no** single `DISCOVERED→…→VERIFIED` enum. Phase 5 keeps existing machines distinct.

| Informal wording | Existing machine (keep separate) |
|---|---|
| Discovered | Discovery inventory / orchestrator `discovery` / E2E DISCOVER |
| Assessed | CVR `EXPOSURE_ASSESSED` |
| Recommended | `MigrationRecommendation` entity |
| Approved | `ApprovalStatus=approved` + case `APPROVED` |
| Planned | `ResponsePlan` / PQM plan / orchestrator `planning` |
| Executing | Assurance `AssuranceStage` / `ResponseOperation.status` (lab) |
| Verified | `verifyAssuranceStore` and/or CVR `ValidationResult` → `RESOLVED` |

## Hard-false helpers (this slice)

| Helper | Value |
|---|---|
| `recommendationImpliesApproval()` | **false** |
| `planImpliesExecution()` | **false** |
| `approvalImpliesVerified()` | **false** |
| `discoveredImpliesVerified()` | **false** |
| `assuranceCompleteImpliesCvrResolved()` | **false** |
| `planningImpliesExecution()` (PQM) | **false** (preserved) |
| `pqmFacadeAuthorizesProductionMigration()` | **false** (preserved) |

SoT: `migration/assurance/multifile-relationship.ts` + existing PQM/CVR boundaries.
