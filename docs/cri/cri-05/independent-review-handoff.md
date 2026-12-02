# CRI-05 Independent Review Handoff

| Field | Value |
|---|---|
| Authorization | **`CRI_05_AUTHORIZED`** |
| Implementer self-check (historical) | **NOT APPROVED** |
| Store IR disposition | **`PASS_WITH_LIMITATIONS`** ([`independent-review.md`](./independent-review.md)) |
| Tip honesty land | **NOT APPROVED** (docs sync only) |
| Requested verdict | PASS / PASS_WITH_LIMITATIONS / REMEDIATION_REQUIRED |
| Evidence | `docs/evidence/cri/cri-05-crypto-agility.json` |
| A1 | `ADVANCED_NOT_COMPLETE` |
| CRI-00 | `EXTERNAL_HOLD` / `OWNER_UNKNOWN` |

## Reviewer checklist

1. Diff stays inside CRI-05 boundaries — reject agility-complete claims, migration-execution trees, A1-complete claims, invented CRI-00 owners / nonzero `ACCEPTED_RISK`, hybrid-assurance-complete claims.
2. Confirm authorization status `CRI_05_AUTHORIZED` and evidence digest matches `cri/cri-05-authorization.ts`.
3. Reproduce agility fallacy: hard-coded RSA + claimed agile-complete → `BLOCKED` + `agilityFallacyDetected=true`.
4. Confirm negotiable TLS + ML-KEM path is `SWAPPABLE_WITH_FRICTION` and **not** treated as agility complete.
5. Confirm same-foundation alternatives preserve CRI-03 independence fallacy.
6. Confirm naive/label-only hybrid bridge preserves CRI-04 honesty (`hybridLabelingHonestyPreservedFromCri04`).
7. Confirm A1 honesty remains `ADVANCED_NOT_COMPLETE` / `a1CryptographicCustodyComplete=false`.
8. Confirm CRI-00 `EXTERNAL_HOLD` / `OWNER_UNKNOWN` / `ACCEPTED_RISK=0`.
9. Confirm schema remains `cri-srm-1.6.0` (no silent rewrite of ENG-15+ historical packs).
10. Run `npm run test:cri-05` and spot-check `npm run demo:cri:agility`.
11. Record independent verdict — implementer must **not** self-approve.

## Normative rules for reviewers

- “Agile” / registry labeling ≠ cryptographic agility complete.
- Alternatives listed ≠ swap-ready.
- Different algorithm names ≠ mathematical independence.
- Hybrid classical+PQ labeling ≠ hybrid security assurance.

## Non-claims to verify remain present

- `not_a1_cryptographic_custody_complete`
- `not_cri_00_disposition_complete`
- `not_agility_label_as_complete`
- `not_alternatives_listed_as_swap_ready`
- `not_cryptographic_agility_complete`
- `not_algorithm_name_diversity_as_math_independence`
- `not_hybrid_label_as_security_assurance`
- `not_self_approved`
