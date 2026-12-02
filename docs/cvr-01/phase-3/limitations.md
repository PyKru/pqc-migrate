# Phase 3 Limitations (honest)

Authorization status **`PHASE_3_AUTHORIZED`** does **not** clear these residuals.

| ID | Limitation | Disposition |
|---|---|---|
| P3-L-01 | CRI-00 residual disposition incomplete; owners `OWNER_UNKNOWN` | **EXTERNAL_HOLD** — blocks org-authoritative CONFIRMED |
| P3-L-02 | `ACCEPTED_RISK` count remains 0 | Do not invent |
| P3-L-03 | Integrity-verified inventory matching is refused for authoritative conclusions | Fail closed |
| P3-L-04 | Lab `CONFIRMED_AFFECTED` is non-authoritative | Must not be treated as org alert |
| P3-L-05 | No migration recommendations / execution in this slice | Out of Phase 3 boundary |
| P3-L-06 | Historical kickoff/residual packs still describe pre-auth `NOT_AUTHORIZED` | Frozen historical SoT; superseded by phase-3-authorization for product |
| P3-L-07 | Independent verification | Store IR **PASS** ([`independent-review.md`](./independent-review.md)); tip honesty land **NOT APPROVED**; CRI-00 EXTERNAL_HOLD retained |

## Non-claims

See `nonClaims` in `docs/evidence/cvr/phase-3-authorization.json`.
