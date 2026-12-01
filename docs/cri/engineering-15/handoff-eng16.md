# Independent-Review Handoff — ENG-15 Operational Reconciliation MVP

| Field | Value |
|---|---|
| Implementer assignment | CRI-ENGINEERING-15 |
| Recommended reviewer assignment | CRI-ENG-16 (or next IR slot) |
| Schema | `cri-srm-1.6.0` |
| Status under review | `CRI_OPERATIONAL_RECONCILIATION_MVP_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW` |
| Mode for reviewer | **Independent review only** — no implementation in the review assignment |

## What to verify

1. Unreconciled ACTIVE impacts are **not** labeled current (`authoritativeCurrent` / freshness).
2. Out-of-band claim decision edits → discoverable as `KNOWN_STALE` → invalidated by operational reconcile.
3. Unrelated impacts preserved; scoped reconcile does not mint freshness for unchecked assets.
4. Failed / incomplete / interrupted runs do **not** advance watermarks.
5. Idempotent re-reconcile; concurrent lock; replay refused.
6. Reassessment required before confirmation returns.
7. Unauthorized roles cannot mutate claims or rewrite reconciliation history.
8. Human and machine freshness labels agree.
9. Historical INVALIDATED confirmations remain inspectable.
10. Prior invariants F-H1, F-H2, L-FA1, L-CX1, M-IMPACT-01 still hold.
11. No continuous ingest / Phase 3 / CRI-00 / enterprise-ready language introduced as certified.

## Primary code

- `cri/operational-reconciliation.ts`
- `cri/operator-auth.ts`
- `cri/claim-content.ts` (auth gate)
- `cri/types.ts` (`cri-srm-1.6.0` reconciliation types)
- `cli/cri-research.ts`
- `tests/unit/cri/eng15-operational-reconciliation.test.ts`

## Docs

- `docs/cri/engineering-15/implementation-report.md`
- `docs/cri/engineering-15/runbook.md`

## Hard boundaries for reviewer

- Do not modify product capability code in the review assignment.
- Do not alter historical assurance verdict documents.
- CRI-00 remains external hold; Phase 3 unauthorized.

## Suggested verdict vocabulary

`VERIFIED` · `VERIFIED_WITH_LIMITATIONS` · `REMEDIATION_REQUIRED` · `INSUFFICIENT_EVIDENCE`
