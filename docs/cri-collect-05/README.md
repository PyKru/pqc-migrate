# CRI-COLLECT-05 — Multi-observation CBOM aggregation

Deterministic, evidence-preserving CBOM aggregation for multiple observations across collectors. Closes **CL-06** / **K2-06** (first-bridged-evidence-row `break`) without a CycloneDX schema bump.

| Field | Value |
|---|---|
| Baseline tip | `6bb22eafd0a537429f4f763e13d087411e44833f` (`origin/main`, COLLECT-04A verified) |
| SoT | `capabilities/discovery/cbom-bridge.ts` + `cbom-aggregation.ts` |
| Contract | [aggregation-contract.md](./aggregation-contract.md) |
| Tests | `tests/unit/discovery-engine/cri-collect-05-cbom-aggregation.test.ts` |
| Independent review | `independent-review.md` — **reserved for IR** (`bc-82ed3448`) |

## Documents

| File | Phase |
|---|---|
| [baseline.md](./baseline.md) | A — inventory / Model A·B boundaries |
| [aggregation-contract.md](./aggregation-contract.md) | B — identities, dedupe, emission rules |
| [implementation-report.md](./implementation-report.md) | C–E / H — pipeline + CLI |
| [adversarial-test-report.md](./adversarial-test-report.md) | F–G — determinism + CL-06 suite |
| [operator.md](./operator.md) | Operator runbook |
| `independent-review.md` | IR only — do not author in implementer PR |

## Disposition updates

| Id | Prior | This mission |
|---|---|---|
| CL-06 | First-bridged-only `break` | **Closed** — all evidence slots emitted |
| K2-06 | Same residual on k8s-tls docs | **Closed** (bridge-level) |
| K3-07 / C2-04 | Same residual references | **Closed** (bridge-level) |

## Holds preserved

CRI-00 · Phase 3 · BENCH-03/04 · no Model A/B merge · no historical verdict rewrite · no `CONTINUOUS_INGESTION_READY` / certification · no live integrations/creds · docs PR #58 not product.
