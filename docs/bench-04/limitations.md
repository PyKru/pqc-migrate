# BENCH-04 limitations and non-claims

| Limitation | Detail |
|---|---|
| Independent tooling | **NE** — no third-party CycloneDX CLI / CBOMkit / VECTOR-Score round-trip executed in this pack |
| Schema suite as primary metric | Authoritative AJV schema CI is ADV-DISC-008; this track uses structural validate + semantic ingest checks |
| CycloneDX 1.7 | Explicit reject measured; not a product support commitment |
| Real-world corpus breadth | One pinned discovery CBOM + labeled synthetics — not industry ubiquity proof |
| Scientific holdout | Still `NOT_SEALED`; BENCH-04 does not cure `BENCHMARK_REMEDIATION_REQUIRED` |
| Product mutations | None — benchmark-only against existing APIs |
| Enterprise / certification | Not claimed |
| Self-approval | Forbidden — IR required |

Unknown-field policy under test: **tolerate on input** (no crash / no silent accept of unsupported specVersion); product export mapper is not required to re-emit unknown extensions.
