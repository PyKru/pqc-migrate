# Performance and scalability evidence

This document records how the framework evaluates performance. Numbers are measured on the developer/CI host via `npm run bench` and written to `docs/evidence/performance-latest.json`.

## What we measure

| Hot path | Why it matters |
|----------|----------------|
| Hybrid keyring creation | ML-KEM + ML-DSA + RSA keygen cost |
| Hybrid-dual encrypt/decrypt | Dual-envelope migration write/read path |
| X25519+ML-KEM encapsulate/decapsulate | Hybrid KEM combiner path |
| Discovery over synthetic estate (200 files) | Inventory scalability signal |

## How to run

```bash
npm run bench
```

## Interpretation

- Absolute timings vary by CPU; track regressions with p50/p95 from the JSON artifact.
- Discovery is linear over readable text files with size caps (see `migration/discovery/scan.ts`).
- Production capacity planning must re-run benches on target hardware and include network/HSM latency.

## Claims we do not make

- That these microbenchmarks equal production multi-region throughput.
- That ML-KEM is “fast enough” for every TLS handshake deployment without stack-specific measurement.
