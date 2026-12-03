# CRI-DISCOVERY-OPERATOR-SOT-01 — Baseline

| Field | Value |
|---|---|
| Mission | `CRI-DISCOVERY-OPERATOR-SOT-01` — Discovery operator source-of-truth alignment |
| Mode | **Docs / operator-contract only** — no collector behavior change; no live/cloud collection |
| Baseline tip (claimed) | `91f33ef` |
| Baseline tip (verified) | `91f33efccad52ffbb49a6f0b97053c2f770d9b59` |
| Tip subject | `fix(tests): TS2322 null → undefined for sharedProvenance in collect-05 (#60)` |
| Match | **MATCH** — `origin/main` at mission start |
| Prior discovery pack | `docs/cri-next-engineering-discovery/` (store) — VG-DISC-01 / VG-DISC-02 / VG-DISC-03 |
| COLLECT-05 | **OBJECTIVE_ALREADY_SATISFIED** — do not reopen |
| CL-06 | **CLOSED** — do not reopen |
| IR later | `bc-82ed3448` — fills `independent-review.md` (not authored here) |
| Holds (unchanged) | **CRI-00** · **Phase 3** · **BENCH-03/04** |
| Forbidden claims | `CONTINUOUS_INGESTION_READY` · certification · FIPS · hardware · historical verdict rewrites |

## Inventory checked against tip

| Surface | Tip SoT | Pre-mission operator drift |
|---|---|---|
| Registry | `capabilities/discovery/orchestrator.ts` `REGISTRY` (8 collectors) | Operator matrix omitted `kubernetes-tls`, `tls-config` |
| Conformance ids | `discovery/conformance/matrix.ts` `REGISTERED_COLLECTOR_IDS` | Same omission in `docs/discovery/collector-support-matrix.md` |
| Inventory notes | `discovery/conformance/inventory.ts` | Accurate; used as wording reference |
| Tests | `tests/unit/discovery-engine/k8s-tls-collect-02.test.ts`, `tls-config-collect-03.test.ts`, `cri-collect-05-cbom-aggregation.test.ts` | Green on tip; not modified for product behavior |
| Collect packs | `docs/cri-collect-02/`, `docs/cri-collect-03/`, `docs/cri-collect-05/` | Authoritative for vertical contracts; this mission points operators at them |
| Confidence calibration | `capabilities/discovery/confidence.ts` | Bands `k8s-tls-secret-parse`, `tls-config-declared` present |
| CBOM aggregation | `capabilities/discovery/cbom-aggregation.ts` | `confidencePolicy=per-evidence-only`; no asset max confidence |
| Known limitations | `docs/discovery/known-limitations.md` | ADV-DISC-009 wording conflated live K8s with FS collector |
| CBOM interop doc | `docs/cbom-interoperability.md` | Listed asset-level `pqcmigrate:confidence` without path split |

## Scope lock

- Update operator docs + contracts only.
- Do **not** add/modify collector functionality.
- Do **not** implement live K8s API, cloud inventory, or arbitrary TLS inference from fixtures.
- Leave `independent-review.md` for IR agent `bc-82ed3448`.
