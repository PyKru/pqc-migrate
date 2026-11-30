# Exposure decision review — matching, exposure, confidence, risk

## Exposure states (actual)

`CONFIRMED_AFFECTED` | `POTENTIALLY_AFFECTED` | `NOT_AFFECTED_BY_THIS_FINDING` | `UNKNOWN` | `REQUIRES_EXPERT_REVIEW`

## Confirmation gate (verified)

`CONFIRMED_AFFECTED` requires:

- Research status established (not RETRACTED/UNASSESSED/DISPUTED/SUPERSEDED path)  
- Strong inventory: `DIRECTLY_OBSERVED` | `PARSED_FROM_CONFIGURATION` | `PARSED_FROM_TELEMETRY` + high confidence + direct/implementation relationship  
- Required applicability conditions not unknown  
- Finding type in confirmable set (excludes pure theoretical math without demonstration)

Weak paths (comments, capability-only, inferred) stay `POTENTIALLY_AFFECTED` or weaker (E2E-20 PASS).

## Matching strengths

- Offered groups ≠ default tokens (E2E-19 PASS)  
- Parameter-set discipline (E2E-12 PASS)  
- Optional `inventoryProperty` dimension scoping (SEM intelligence work)

## Gaps

| ID | Issue | Severity |
|----|-------|----------|
| E2E-EXP-03 | No stale-inventory / freshness comparison vs finding dates | Medium (E2E-16 FAIL) |
| E2E-EXP-01 | Integrity failure not blocking confirmed exposure path | High (pipeline) |
| — | Confidence and migrationPriority interact only loosely with exposure state | Informational |

`NOT_AFFECTED_BY_THIS_FINDING` correctly means “this finding’s scope does not apply,” not universal safety — documented in applicability notes for retractions/param mismatches.
