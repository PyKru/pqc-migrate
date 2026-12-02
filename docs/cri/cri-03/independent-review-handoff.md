# CRI-03 Independent Review Handoff

| Field | Value |
|---|---|
| Authorization | **`CRI_03_AUTHORIZED`** |
| Implementer self-check (historical) | **NOT APPROVED** |
| Store IR disposition | **`PASS_WITH_LIMITATIONS`** ([`independent-review.md`](./independent-review.md)) |
| Tip honesty land | **NOT APPROVED** (docs sync only) |
| Requested verdict | PASS / PASS_WITH_LIMITATIONS / REMEDIATION_REQUIRED |
| Evidence | `docs/evidence/cri/cri-03-diversity.json` |
| A1 | `ADVANCED_NOT_COMPLETE` |
| CRI-00 | `EXTERNAL_HOLD` / `OWNER_UNKNOWN` |

## Reviewer checklist

1. Diff stays inside CRI-03 boundaries — reject CRI-04/05 product trees, A1-complete claims, invented CRI-00 owners / nonzero `ACCEPTED_RISK`.
2. Confirm authorization status `CRI_03_AUTHORIZED` and evidence digest matches `cri/cri-03-authorization.ts`.
3. Reproduce independence fallacy: ML-KEM + ML-DSA → shared Module-LWE / LATTICE; `independenceFallacyDetected=true`.
4. Confirm concentration risk elevates on lattice-only catalog and improves when a distinct HASH family (SLH-DSA extension) is present.
5. Confirm A1 honesty remains `ADVANCED_NOT_COMPLETE` / `a1CryptographicCustodyComplete=false`.
6. Confirm CRI-00 `EXTERNAL_HOLD` / `OWNER_UNKNOWN` / `ACCEPTED_RISK=0`.
7. Confirm schema remains `cri-srm-1.6.0` (no silent rewrite of ENG-15+ historical packs).
8. Run `npm run test:cri-03` and spot-check `npm run demo:cri:diversity`.
9. Record independent verdict — implementer must **not** self-approve.

## Normative rule for reviewers

Different algorithm names ≠ mathematical independence.

## Non-claims to verify remain present

- `not_a1_cryptographic_custody_complete`
- `not_cri_00_disposition_complete`
- `not_algorithm_name_diversity_as_math_independence`
- `not_cri_04_authorized` / `not_cri_05_authorized`
- `not_self_approved`
