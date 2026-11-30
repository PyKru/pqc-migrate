# Migration prioritization model

Implementation: `discovery/prioritize.ts` → `explainMigrationPriority`

## Separated layers

1. **Observation** — what was collected (kind, detectionCategory, location)
2. **Cryptographic classification** — quantum label from `classify.ts`
3. **Confidence** — max evidence confidence (not a risk score)
4. **Migration priority** — 0–100 heuristic with explicit reasons
5. **Recommended action** — investigate / plan-migration / monitor / no-action / insufficient-evidence

## Hard rules

- COMMENT_MATCH / STRING_LITERAL_MATCH → action `insufficient-evidence`, priority ≤10
- INFERRED dependency → priority reduced; runtime unknown listed
- Certificate PK ≠ signature; both appear in `observed[]` when known
- Missing environment / conflicts listed under `unknowns[]`

## Non-claims

Not a compliance determination. Not business-criticality. Does not invent data sensitivity.
