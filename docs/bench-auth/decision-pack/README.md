# BENCH Request A/B Decision Pack

| Field | Value |
|---|---|
| Slice | `BENCH-REQUEST-AB-DECISION-PACK` |
| Honesty status | **`BENCH_REQUEST_AB_DECISION_PACK_HONESTY_COMPLETE`** |
| Decision state | **`REQUEST_A_AND_B_APPROVED`** |
| Enforcement | **`STOP_UNAUTHORIZED_TRACKS_ONLY`** |
| Request A / BENCH-03 | **`AUTHORIZED`** (`BENCH_03_AUTHORIZED`) |
| Request B / BENCH-04 | **`AUTHORIZED`** (`BENCH_04_AUTHORIZED`) |
| Holdout | **`NOT_SEALED`** |
| Self-check | **NOT APPROVED** — Independent Reviewer required for both workload tracks |

## Pack documents

| Doc | Role |
|---|---|
| [`decision-pack-honesty.md`](./decision-pack-honesty.md) | Honesty lock + live decision narrative |
| [`request-a-decision-dossier.md`](./request-a-decision-dossier.md) | Request A dossier |
| [`request-b-decision-dossier.md`](./request-b-decision-dossier.md) | Request B dossier |
| [`decision-readiness-matrix.md`](./decision-readiness-matrix.md) | Readiness vs authorization matrix |
| [`authorization-gate-status.md`](./authorization-gate-status.md) | Pack-local gate/decision status |
| [`authorization-gate-status.json`](./authorization-gate-status.json) | Machine-readable pack-local status |

Machine evidence: [`../../evidence/bench/request-ab-decision-pack.json`](../../evidence/bench/request-ab-decision-pack.json).
