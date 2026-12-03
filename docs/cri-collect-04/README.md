# CRI-COLLECT-04 — Universal Discovery collector contract conformance

Reusable **deterministic adversarial conformance harness** proving every registered Discovery collector adheres to shared contracts.

| Field | Value |
|---|---|
| Tip baseline | `39d0570` (`origin/main` at branch cut) |
| Harness | `discovery/conformance/` |
| Tests | `tests/unit/discovery-engine/conformance/` |
| Command | `npm run test:discovery:conformance` |
| CI job | `discovery-conformance` in `.github/workflows/ci.yml` |
| Independent review | `independent-review.md` — **reserved for IR** (`bc-82ed3448`) |
| Follow-on | [CRI-COLLECT-04A](../cri-collect-04a/) — R2–R5 + C6 residual hardening |

## Documents

| File | Phase |
|---|---|
| [baseline.md](./baseline.md) | A — collector inventory |
| [conformance-matrix.md](./conformance-matrix.md) | B — check × collector matrix |
| [implementation-report.md](./implementation-report.md) | C–F — harness / adapters / CI |
| [mutation-test-report.md](./mutation-test-report.md) | E — defect doubles |
| [operator.md](./operator.md) | Operator runbook |
| `independent-review.md` | IR only — do not author in implementer PR |

## Residual register (post-IR)

Human-review items from COLLECT-04 IR §6 are tracked in **[cri-collect-04a/remediation-delta.md](../cri-collect-04a/remediation-delta.md)** (do not duplicate the full register here). **R1** remains EXTERNAL.

## Holds preserved

CRI-00 · Phase 3 · BENCH-03/04 · no live K8s/cloud API · no Model A/B merge · no historical verdict/evidence meaning changes · no `CONTINUOUS_INGESTION_READY` / certification / SoftHSM-as-hardware claims · no secret persistence beyond disposable fixtures.
