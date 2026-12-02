# Track B — BENCH-04 CBOM and Ecosystem Interoperability (Proposal)

**Implementation status:** **`AUTHORIZED`** — Request B APPROVED (2026-12-02, ENG-ORCH-01 `BENCH-04-WL`); workloads under `docs/bench-04/`  

**Gate-resolution status:** `BENCH_AUTH_AUTHORIZATION_GATE_RESOLUTION_COMPLETE` (historical — gate resolution itself did not approve Request B)  
**Workload status:** `BENCH_04_CBOM_INTEROPERABILITY_WORKLOADS_COMPLETE` (implementation complete; **not** self-approved — awaits IR)  
**Proposed product pin:** unmodified `944612e` / `cri-srm-1.6.0`  
**Focus:** External-format compatibility and **semantic** preservation (not parse-success alone)  
**Distinct from:** ADV-DISC-008 authoritative CycloneDX schema CI  
**Sibling track:** BENCH-03 is separately **`AUTHORIZED`** under Request A / `BENCH-03-WL` — Request B still does not by itself approve Request A

## 1. Objective

Test CBOM / CycloneDX import–export behavior for conformance, round-trip fidelity, unknown/unsupported fields, cryptographic relationship preservation, and interoperability with independent tooling where fixtures are obtainable.

## 2. Compatibility matrix (proposed)

| Area | Scope |
|---|---|
| CycloneDX 1.6 | Import, export, validate, round-trip |
| CycloneDX 1.7 | Attempt support or **document explicit reject**; no silent accept |
| CBOM profiles | Crypto assets, algorithms, certificates, keys as represented by platform |
| Malformed input | Error reporting quality; no crash / silent corruption |
| Independent tools | Where feasible: public fixtures and/or independent CBOM producers/consumers |

## 3. Semantic checks (required)

A successful schema parse is **insufficient**. Also measure:

- Parameter-set representation fidelity  
- Algorithm / protocol relationship preservation  
- Certificate and key metadata handling  
- Stable identity (`bom-ref` / equivalent) and provenance fields  
- Unknown-field and unsupported-field behavior (preserve, strip, or reject — must be documented and tested)  
- Deterministic output for identical inputs  
- Data-loss inventory on round-trip  

## 4. Metrics (required)

| Metric | Definition |
|---|---|
| Schema conformance rate | Valid / attempted per spec version |
| Import/export success | Pass/fail with error taxonomy |
| Semantic preservation score | Field/relationship checklist per fixture |
| Data loss / unsupported-field events | Count + examples |
| Independent tooling compatibility | Consume/produce results where fixtures exist; else **NE** |
| Determinism | Byte- or canonical-JSON stable across N runs |

## 5. Fixtures

- Prefer publicly available real-world / independent CBOM fixtures when licensing permits  
- Supplement with labeled synthetic fixtures for edge cases (malformed, 1.7, unknown fields)  
- Version and hash every fixture; separate “real” vs “synthetic” in reports  

## 6. Planned deliverables (post-authorization only)

1. Frozen baseline + environment  
2. Fixture manifest (hashed)  
3. Execution scripts  
4. Raw results  
5. Metric calculations  
6. Failure analysis  
7. Independent review  
8. Explicit limitations  
9. Executive summary  

Delivered under `docs/bench-04/` after Request B APPROVED.

## 7. Explicit non-claims

- Not proof of industry-wide CBOM ubiquity  
- Not scientific research-intelligence validation  
- Not enterprise readiness  
- Does not seal BENCH-02 holdout (`NOT_SEALED` remains) or cure `BENCHMARK_REMEDIATION_REQUIRED`  
- 1.7 support remains “measure or explicitly reject,” not a product-commitment under this proposal
