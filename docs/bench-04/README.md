# BENCH-04 — CBOM and Ecosystem Interoperability Workloads

| Field | Value |
|---|---|
| Track | BENCH-04 (Request B) |
| Slice | `BENCH-04-WL` |
| Status | `BENCH_04_CBOM_INTEROPERABILITY_WORKLOADS_COMPLETE` |
| Authorization | Request B **APPROVED** (ENG-ORCH-01 explicit grant) |
| Product baseline | `944612e` / `cri-srm-1.6.0` |
| Package | `0.1.0` |
| Product code modified | **No** |
| Distinct from | ADV-DISC-008 CycloneDX schema CI |
| Store IR disposition | **`PASS_WITH_LIMITATIONS`** — tip record [`independent-review.md`](./independent-review.md) |
| Tip honesty land self-check | **NOT APPROVED** — docs sync only; does not self-approve IR |

## Objective

Measure CBOM / CycloneDX **semantic** interoperability of the existing PQC Migrate interop surface (`validateCbomDocument`, `ingestCbom`, `roundTripCbomRefs`) — not schema-CI alone, not industry certification.

## Layout

| Path | Role |
|---|---|
| `environment.json` | Frozen baseline + runtime |
| `fixture-manifest.json` | Hashed fixture register (real vs synthetic) |
| `fixtures/` | Workload inputs |
| `harness/run-workloads.ts` | Execution entrypoint |
| `results/raw-results.json` | Per-fixture raw outcomes |
| `metrics.json` | Aggregated metrics |
| `failure-analysis.md` | Expectation mismatches / taxonomy notes |
| `limitations.md` | Explicit non-claims |
| `executive-summary.md` | Short results narrative |
| `reproducibility.md` | How to re-run |
| `independent-review.md` | Tip IR disposition (**PASS_WITH_LIMITATIONS**) |

## Commands

```bash
npm run bench:04
npm run test:bench-04
```

Do **not** treat `npm run cbom:schema-validate` / `npm run test:cbom-schema` as this track.

## Related

- Proposal: [`../bench-auth/bench-04-cbom-interoperability-proposal.md`](../bench-auth/bench-04-cbom-interoperability-proposal.md)
- Evidence: [`../evidence/bench/bench-04-workloads.json`](../evidence/bench/bench-04-workloads.json)
- Module: `bench/bench-04-workloads.ts`
