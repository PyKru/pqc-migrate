# Continuous reassessment review

## Implemented

- `applyFindingRevisions` marks prior findings RETRACTED/SUPERSEDED without deleting them (E2E-25 PASS).  
- `reassessAgainstInventory` returns `history` + `transitions` (E2E-26 PASS).  
- New assessments get new `assessmentId` values; priors can be referenced via `priorAssessmentId` / history entries.

## Gaps

- Inventory staleness vs new findings is not automatic (E2E-16).  
- New passive telemetry does not automatically invalidate prior exposures unless reassessment is invoked.  
- No scheduled continuous monitor in-package — operator-driven.

Historical decisions remain auditable **if** the operator retains prior run outputs / history payloads.
