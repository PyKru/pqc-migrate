# CRI-COLLECT-04 — Phase A baseline (collector inventory)

| Field | Value |
|---|---|
| Task | CRI-COLLECT-04 / CRCR-67 |
| Tip SHA | `39d057057bb434500bc169d350f1f140d3c224c0` (`origin/main`) |
| Nature | Engineering-only inventory — **no new collector** |
| SoT | `capabilities/discovery/orchestrator.ts` `REGISTRY` via `listCollectors()` |

## Registered collectors (tip)

| # | `collectorId` | Version | In `defaultCollectors` | Observation kinds (contracted) | Option A provenance overlay |
|---|---|---|---|---|---|
| 1 | `certificates` | 0.1.0 | yes | `DIRECTLY_OBSERVED` | yes (COLLECT-01) |
| 2 | `tls-endpoint` | 0.1.0 | yes | `DIRECTLY_OBSERVED` | no |
| 3 | `source-code` | 0.1.0 | yes | `PARSED_FROM_SOURCE` / `UNKNOWN` | no |
| 4 | `dependencies` | 0.1.0 | yes | `INFERRED` | no |
| 5 | `ssh` | 0.1.0 | yes | host-key direct / config parsed | yes |
| 6 | `kubernetes-tls` | 0.1.0 | yes | `PARSED_FROM_CONFIGURATION` | yes (COLLECT-02) |
| 7 | `tls-config` | 0.1.0 | yes | `PARSED_FROM_CONFIGURATION` | yes (COLLECT-03) |
| 8 | `passive-network` | 0.1.0 | **no** (auto when `passiveTelemetryRoots`) | `PARSED_FROM_TELEMETRY` | no |

**Count:** 8 registered · 7 default · 1 opt-in (passive-network).

## Normative contracts reused (not duplicated)

| Doc | Role |
|---|---|
| `docs/cri-collect-01/collector-observation-contract.md` | Certificates vertical + shared execution-state / evidence honesty |
| `docs/cri-collect-02/contract-extension.md` | `kubernetes-tls` Option A extension |
| `docs/cri-collect-03/contract.md` | `tls-config` Option A extension |
| `docs/discovery/collector-support-matrix.md` | Support status / inputs |
| `discovery/collectors/contract.ts` | SPI (`DiscoveryCollector`) |
| `capabilities/discovery/{types,confidence,execution-state}.ts` | Model B types + ordinal bands |

This baseline does **not** invent a parallel inventory SoT (ADR 0002) and does not reopen CRI-00 / Phase 3 / BENCH-03/04.

## Explicit non-claims

- Not live Kubernetes / cloud API collection
- Not network-dependent conformance for `tls-endpoint` (shape-double + `NO_TARGETS`)
- Not `CONTINUOUS_INGESTION_READY` / certification / SoftHSM-as-hardware
- Not Model A/B merge
