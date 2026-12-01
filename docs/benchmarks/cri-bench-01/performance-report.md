# Performance Report

## Environment (LAB)

| Item | Value |
|---|---|
| Date (UTC) | 2026-12-01 |
| Git tip (docs harness) | `fe3b4f5` |
| Capability baseline | `944612e` / `cri-srm-1.6.0` |
| Node | v22.23.4 |
| OS | Linux 6.12.x |
| CPUs | 4 |
| RAM | ~15 GiB total (shared cloud agent VM) |
| Method | Existing `npm run bench` + historical IR scale notes |

**These are lab-bound numbers. They are not production SLAs and not 1k/10k/100k results.**

## Executed measurements (LAB)

### Crypto microbenchmarks (`npm run bench`)

| Name | Iterations | Median (p50) ms | p95 ms | Approx ops/s |
|---|---|---|---|---|
| keyring.create | 8 | 21.525 | 82.478 | 28.3 |
| encrypt.hybrid-dual | 40 | 0.658 | 1.114 | 1350.1 |
| decrypt.hybrid-dual | 40 | 1.398 | 2.41 | 660.2 |
| hybrid-kem.encapsulate | 30 | 2.04 | 2.595 | 469.2 |
| hybrid-kem.decapsulate | 30 | 1.729 | 2.096 | 561.3 |

Warm-up: built into harness (≤5). p99 **not** emitted by current harness (gap in stats protocol vs methodology ideal).

### Synthetic discovery estate

| Files | Wall ms | Deps counted |
|---|---|---|
| 200 | 22.82 | 400 |

Raw artifact path written by harness: `docs/evidence/performance-latest.json` (LAB).

### Historical CRI impact scale (ENG-11 independent probe notes)

| Inventory n (1 claim) | Wall ms (reported IR) |
|---|---|
| 12 | ~13 |
| 50 | ~137 |
| 200 | ~1662 |

**Do not extrapolate** to 1k/10k/100k from these points.

## Planned but **not executed** (NE)

| Tier | Assets | Status | Blocker |
|---|---|---|---|
| Stress-1 | 1,000 | **NE** | Requires authorized scale run + corpus generator + stats harness upgrade (p99, RSS) |
| Stress-2 | 10,000 | **NE** | Same + longer wall-clock / memory headroom |
| Stress-3 | 100,000 | **NE** | Infrastructure may not permit on this VM; must record refusal with reason |

### Required future capture (when authorized)

- median / P95 / **P99** latency for impact assess, reconcile, CBOM export/import  
- throughput (assets/s)  
- peak RSS / CPU%  
- store bytes growth  
- concurrency: 1 / 4 / 8 workers (correctness first)  
- workload composition mix  

## Concurrent processing & recovery

| Scenario | Evidence | Status |
|---|---|---|
| Reconcile lock / overlapping refusal | ENG-16 IV | Demonstrated in-process |
| Restart preserves watermark | ENG-16 IV | Demonstrated |
| Multi-host concurrent writers | — | **NE** (L-OPS-02/03) |
| Crash mid-persist at OS level | Partial inject hooks | Limited IV; full chaos **NE** |

## Storage

File-backed JSON SRM/CVR stores: growth characteristics at 1k–100k assets **NE**. Lab stores remain small-fixture scale.

## Claims allowed from this report

- Lab microbench and n≤200 discovery/impact timings exist.  
- Production-scale performance is **not established**.  
- Enterprise capacity certification is **not supported**.
