# CRI-ENGINEERING-08 — Mathematical Consistency & Attack Resource Model Remediation

| Field | Value |
|---|---|
| Assignment | `CRI-ENGINEERING-08` |
| Baseline | `598d003` (ENG-06) |
| Parent | CRI-01 / CRI-02 |
| Status | **`CRI_FOUNDATION_COMPLEXITY_REMEDIATION_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW`** |
| Schema | `cri-srm-1.3.0` |
| Closes | ENG-07 residuals **L-FA1**, **L-CX1** |
| Boundaries | CRI-00 unchanged · Phase 3 unauthorized · no assurance-verdict edits |

## L-FA1 — PS ↔ AlgebraicStructure consistency

- Authoritative fields remain on `ParameterSet` and `AlgebraicStructure`.
- `evaluateStructureConsistency()` outcomes: `CONSISTENT` · `CONTRADICTORY` · `INSUFFICIENT_INFORMATION` · `UNSUPPORTED_CLASSIFICATION`.
- `FoundationAnalysis` records `consistencyOutcome`, `consistencyRationale`, `blocksTrustedConclusions`.
- Contradictory / unsupported classifications **cannot** produce trusted `APPLICABLE` (applicability gated).
- `correctParameterStructureBinding()` is append-only (CorrectionEvent + superseding analysis); refuses contradictory binds.

## L-CX1 — First-class attack resource assumptions

- New `AttackResourceAssumptions` entity: hardware architecture, circuit model, gate assumptions, logical vs physical qubits, parallelization model/degree, memory/time/ops with units, error-correction/overhead notes, provenance, uncertainty.
- Missing quantities stay `{ unknown: true }` — **no optimistic defaults**.
- Incompatible assumption sets → `INCOMPARABLE_RESOURCE_ASSUMPTIONS` (refuses ranking).
- Updating assumptions supersedes prior records and invalidates dependent complexity analyses / resource-backed applicability.

## CLI

```bash
npm run test:cri
npx tsx cli/pqc-migrate.ts cri foundation --store <dir> --parameter-set srm-ps-mlkem-512-v1
npx tsx cli/pqc-migrate.ts cri complexity --store <dir> --claim <id>
npx tsx cli/pqc-migrate.ts cri correct-structure --store <dir> --parameter-set <id> --algebraic-structure <id|null> --rationale "…"
```

## Tests

- `tests/unit/cri/eng08-remediation.test.ts` — L-FA1 / L-CX1 adversarial cases + 1.2→1.3 migration
- Full `npm run test:cri` (48)
- ENG-07 matrix (updated for remediations) 32/32
- ENG-05 trust suite + CVR regressions green

## Non-claims

Does **not** declare independent closure of L-FA1/L-CX1. Does not invent mathematical equivalences. Does not auto-promote theory to practical exploitability. CRI-00 / Phase 3 untouched.
