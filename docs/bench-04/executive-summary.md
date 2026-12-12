# BENCH-04 executive summary

Authorized BENCH-04 CBOM interoperability workloads executed under ENG-ORCH-01 grant `BENCH-04-WL` (Request B APPROVED). Benchmark-only track for living fixtures; product dual-wire support landed separately under CRI-CBOM-017 (#104). Distinct from ADV-DISC-008 schema CI.

Narrative synced under **CBOM-EX-001** to match living fixtures (closes **L-BENCH-04-STALE-NARRATIVE**). Tip honesty land remains **NOT APPROVED**.

## Headline metrics

| Metric | Value |
|---|---|
| Fixtures attempted | 7 (6 synthetic, 1 real) |
| Schema conformance rate (expectation-aware) | **1.0** |
| Import/export success rate | **1.0** |
| Mean semantic preservation score | **1.0** |
| Determinism pass rate | **1.0** |
| Independent tooling compatibility | **NE** |
| Data-loss events | **0** |

## Verdict for implementers

Existing structural validate + ingest round-trip behavior on this fixture set is **expectation-faithful** (accept 1.6 / accept 1.7 / reject 1.8 and malformed / tolerate unknown extensions without corruption). This is **not** third-party interop certification, enterprise readiness, or scientific holdout closure.

**Store IR disposition:** **`PASS_WITH_LIMITATIONS`** ([`independent-review.md`](./independent-review.md)).  
**Tip honesty land self-check:** **NOT APPROVED** — docs sync only.
