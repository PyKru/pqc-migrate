# CRI-04 Independent Review Handoff

| Field | Value |
|---|---|
| Authorization | **`CRI_04_AUTHORIZED`** |
| Implementer self-check (historical) | **NOT APPROVED** |
| Store IR disposition | **`PASS_WITH_LIMITATIONS`** ([`independent-review.md`](./independent-review.md)) |
| Tip honesty land | **NOT APPROVED** (docs sync only) |
| Requested verdict | PASS / PASS_WITH_LIMITATIONS / REMEDIATION_REQUIRED |
| Evidence | `docs/evidence/cri/cri-04-hybrid-assurance.json` |
| A1 | `ADVANCED_NOT_COMPLETE` |
| CRI-00 | `EXTERNAL_HOLD` / `OWNER_UNKNOWN` |

## Reviewer checklist

1. Diff stays inside CRI-04 boundaries — reject CRI-05 product trees, A1-complete claims, invented CRI-00 owners / nonzero `ACCEPTED_RISK`, hybrid-assurance-complete claims.
2. Confirm authorization status `CRI_04_AUTHORIZED` and evidence digest matches `cri/cri-04-authorization.ts`.
3. Reproduce hybrid fallacy: `CONCAT_ONLY` + classical fallback → elevated composition risk; `hybridFallacyDetected=true`.
4. Confirm X25519+ML-KEM HKDF is cross-foundation and **not** treated as third-party certified.
5. Confirm dual-lattice “hybrid” preserves CRI-03 independence fallacy (`independenceFallacyAmongPq`).
6. Confirm A1 honesty remains `ADVANCED_NOT_COMPLETE` / `a1CryptographicCustodyComplete=false`.
7. Confirm CRI-00 `EXTERNAL_HOLD` / `OWNER_UNKNOWN` / `ACCEPTED_RISK=0`.
8. Confirm schema remains `cri-srm-1.6.0` (no silent rewrite of ENG-15+ historical packs).
9. Run `npm run test:cri-04` and spot-check `npm run demo:cri:hybrid`.
10. Record independent verdict — implementer must **not** self-approve.

## Normative rules for reviewers

- Hybrid classical+PQ labeling ≠ hybrid security assurance.
- Different algorithm names ≠ mathematical independence.

## Non-claims to verify remain present

- `not_a1_cryptographic_custody_complete`
- `not_cri_00_disposition_complete`
- `not_hybrid_label_as_security_assurance`
- `not_hybrid_assurance_complete`
- `not_algorithm_name_diversity_as_math_independence`
- `not_cri_05_authorized`
- `not_self_approved`
