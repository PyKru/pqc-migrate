# BENCH-04 failure analysis

**Run:** harness `docs/bench-04/harness/run-workloads.ts`  
**Expectation mismatches:** **none** (7/7 fixtures matched expected accept/reject posture)

Narrative synced under **CBOM-EX-001** (L-BENCH-04-STALE-NARRATIVE): unsupported-spec reject is **`1.8`**; **`1.7`** is accept.

## Taxonomy observations

| Fixture | Outcome | Notes |
|---|---|---|
| `synthetic-1.6-valid` | Accept | Algorithm / certificate / protocol + dependency refs preserved |
| `synthetic-1.6-unknown-fields` | Accept + unknown fields | Top-level `x-bench04-unknown` and `x-unknown:*` property tolerated; no crash |
| `synthetic-1.7-valid` | Accept | CycloneDX 1.7 (schema pin 1.7.2) structural + ingest after CRI-CBOM-017 |
| `synthetic-1.8-reject` | Reject | `unsupported-spec-version` taxonomy; ingest fail-closed |
| `synthetic-malformed` | Reject | `invalid-serial` taxonomy; ingest fail-closed |
| `synthetic-relationships` | Accept | Non-crypto `library` component listed unsupported (not silently dropped) |
| `real-discovery-cbom` | Accept | Pinned discovery export round-trip bom-refs |

## Data loss

`dataLossEventCount = 0` on this corpus.

## Unsupported-field events

Count `2` — expected for unknown-field fixture observation + relationship fixture unsupported non-crypto component listing. Not treated as failures.

## Independent tooling

**NE** — no external CycloneDX consumer/producer invoked. Recorded as a limitation, not a silent pass.
