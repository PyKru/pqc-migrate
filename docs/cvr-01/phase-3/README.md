# CVR-01 Phase 3 — Organizational Exposure / Risk

| Field | Value |
|---|---|
| Status | **`PHASE_3_AUTHORIZED`** (explicit ENG-ORCH-01 / user grant `PHASE3-IMPL`) |
| Implementation | **`PHASE_3_IMPLEMENTATION_COMPLETE_READY_FOR_INDEPENDENT_VERIFICATION`** (historical machine token) |
| Store IR disposition | **`PASS`** — tip record [`independent-review.md`](./independent-review.md) |
| Trust class | **`LAB_SYNTHETIC_EXPLICITLY_UNTRUSTED`** |
| CRI-00 | **`EXTERNAL_HOLD`** / `CRI_00_RESIDUAL_DISPOSITION_INCOMPLETE` |
| Owners | **`OWNER_UNKNOWN`** |
| `ACCEPTED_RISK` | **0** (not invented) |
| Org-authoritative CONFIRMED | **`BLOCKED_BY_CRI_00_EXTERNAL_HOLD`** |
| Tip honesty land self-check | **NOT APPROVED** — docs sync only; does not self-approve IR |
| Package | `0.1.0` (preserved) |

## Scope (authorized)

1. Organizational asset matching / applicability (`cvr/organizational-exposure/`)
2. Exposure determination with lab non-authoritative labels (`cvr/exposure/`)
3. Risk scoring / prioritization (operator-visible; never auto-migrate)

## Out of scope (unchanged)

- CRI-03 / CRI-04 / CRI-05 product
- BENCH-03 / BENCH-04 workloads
- Continuous ingest / scale programs
- Migration execution / production cert replace
- Invented `ACCEPTED_RISK` owners or silent CRI-00 completion

## Documents

| Document | Role |
|---|---|
| [authorization-record.md](./authorization-record.md) | Grant + APPROVED control linkage |
| [architecture.md](./architecture.md) | Module map under existing CRI/CVR architecture |
| [implementation-report.md](./implementation-report.md) | What shipped + verification |
| [limitations.md](./limitations.md) | Honest residuals under CRI-00 hold |
| [independent-review-handoff.md](./independent-review-handoff.md) | Historical IR checklist |
| [independent-review.md](./independent-review.md) | Tip disposition (store IR **PASS**) |

## Historical gates (frozen)

Kickoff readiness + residual honesty packs remain historical SoTs and must **not** be rewritten:

- `docs/cvr-01/phase-3-kickoff/` — `PHASE_3_KICKOFF_READINESS_COMPLETE`
- Kickoff evidence digest `fb6148a25b…` frozen
- Product authorization SoT: `cvr/phase-3-authorization.ts` + `docs/evidence/cvr/phase-3-authorization.json`
