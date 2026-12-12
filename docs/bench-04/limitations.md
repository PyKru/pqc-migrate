# BENCH-04 limitations and non-claims

| Limitation | Detail |
|---|---|
| Independent tooling | Pack metric remains **NE**; separate CRI-CBOM-017 agent probe recorded CycloneDX CLI v0.33.1 JSON Pass (not a tip-honesty seal) |
| Schema suite as primary metric | Authoritative AJV schema CI is ADV-DISC-008; this track uses structural validate + semantic ingest checks |
| CycloneDX 1.7 | Fixture set adapted under CRI-CBOM-017: `synthetic-1.7-valid` accept; unsupported-spec reject retargeted to `1.8` |
| Real-world corpus breadth | One pinned discovery CBOM + labeled synthetics — not industry ubiquity proof |
| Scientific holdout | Still `NOT_SEALED`; BENCH-04 does not cure `BENCHMARK_REMEDIATION_REQUIRED`; tip honesty land **NOT APPROVED** |
| Product mutations | BENCH-04 slice still records `productCodeModified=false`; dual-version product support landed via CRI-CBOM-017 (separate mission) |
| Enterprise / certification | Not claimed |
| Self-approval | Forbidden — IR required |

Unknown-field policy under test: **tolerate on input** (no crash / no silent accept of unsupported specVersion); product export mapper is not required to re-emit unknown extensions.
