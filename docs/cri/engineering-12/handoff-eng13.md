# ENG-13 Independent Review Handoff — Claim Mutation Invalidation

| Field | Value |
|---|---|
| Implementer assignment | CRI-ENGINEERING-12 |
| Implementer status | `CRI_IMPACT_MUTATION_INVALIDATION_IMPLEMENTED_PENDING_INDEPENDENT_REVIEW` |
| Baseline reviewed by ENG-11 | `90f42165fe3841fa1a777327cf589dfa7cc518bb` |
| Finding under remediation | **M-IMPACT-01** (ENG-11) |
| Schema | `cri-srm-1.5.0` |
| Scope | CRI-01 / CRI-02 only |

## What to verify

1. Decision-relevant claim edits invalidate all dependent ACTIVE impacts for that claim; historical rows remain inspectable and non-authoritative.
2. Presentation-only edits do not invalidate.
3. Nested parameter/dimension edits are detected via content digest.
4. Multi-claim isolation: editing claim A does not invalidate claim B impacts.
5. Mid-assessment mutation cannot activate stale CONFIRMED.
6. Replay cannot reactivate INVALIDATED confirmations.
7. Reassessment requires current digests + eligibility gates; failed reassessment ≠ CONFIRMED revival.
8. F-H1 / F-H2 / L-FA1 / L-CX1 still hold.
9. ENG-11 report/verdict files were not modified.

## Suggested probe entry points

- `correctClaimContent`, `reconcileStaleImpactAgainstClaims`, `reassessResearchToAssetImpact`, `analyzeResearchToAssetImpact`
- `tests/unit/cri/eng12-claim-mutation.test.ts`
- CLI: `cri correct-claim`, `cri reassess-impact`, `cri reconcile-impact`

## Preserve

- ENG-11 independent review documents (unchanged)
- CRI-00 external hold
- Phase 3 unauthorized

## Completion expectation for ENG-13

Independent verdict only — do not treat implementer tests as substitute for independent probes.
