# BENCH-01 Methodology

## 1. Purpose

Provide a **reproducible** way to compare the PQC Migration Platform against:

1. NIST/NCCoE Migration to PQC discovery and inventory expectations.
2. CycloneDX CBOM (1.6 and 1.7) interoperability.
3. CBOMkit / related open CBOM tooling.
4. Publicly documented enterprise cryptographic posture / PQC-readiness platforms.

Separate **independently verified** results from **implementation self-tests**, **documentation claims**, and **vendor advertising**.

## 2. Evidence classes (mandatory labels)

| Code | Meaning | May support “demonstrated” claims? |
|---|---|---|
| **IV** | Independently reviewed adversarial probes / published IR verdicts | Yes, with cited verdict + commit |
| **ST** | Implementation unit/integration self-tests | Supporting only; not substitute for IV |
| **LAB** | Lab measurement on this harness (this pack) | Yes, as lab-bound; not production-scale |
| **DOC** | Project documentation / public specs | Context only |
| **ADV** | Competitor/vendor public marketing or docs | Competitor “advertised” column only |
| **NE** | Not executed in this assignment | Must not be claimed as measured |
| **NA** | Out of authorized scope | Explicitly excluded |

**Rule:** A capability is never labeled “independently demonstrated” based solely on ST or DOC.

## 3. Benchmark dimensions → measurement plans

| # | Dimension | Primary corpus | Metrics | Evidence status in BENCH-01 |
|---|---|---|---|---|
| 1 | Scientific research classification | CIRG / Module-LWE fixtures; theoretical vs practical dimensions | Correct dimension; no theory→practical auto-promote; FP/FN | **IV** via ENG-05…13 lineage |
| 2 | Parameter-specific applicability | Exact PS match, PARTIAL_PARAMS, family-only, missing metadata | Exact-PS accuracy; family-only must not equal confirmed | **IV** ENG-11/13 |
| 3 | Evidence integrity & provenance | Tamper / missing / substitute artifacts; trust classes | Fail-closed invalidation; integrity outcomes | **IV** F-H1/F-H2; PASS-ADV-15; CVR Phase 2 |
| 4 | Asset matching & multi-asset impact | 12-asset fixture; multi-claim / multi-asset | Six-outcome correctness; explanation fields | **IV** ENG-11 |
| 5 | Mutation invalidation & reconciliation | OOB mutate; correctClaim; reconcile runs | Stale detection; watermark; no CURRENT without reconcile | **IV** ENG-13/16 |
| 6 | Cryptographic discovery coverage | Collector matrix + sample estates | Coverage vs NCCoE inventory categories | **DOC/ST**; partial **IV** on SEM/passive/E2E tracks |
| 7 | CBOM interoperability | Export/validate/import 1.6; planned 1.7 fixtures | Round-trip; reject unsupported; CBOMkit consume/produce | **ST/DOC** for 1.6; **NE** for 1.7 & live CBOMkit exchange |
| 8 | Throughput / latency / memory / storage | Workloads 1k / 10k / 100k assets | median, P95, P99, ops/s, RSS, disk | **LAB** micro + discovery n=200; **NE** at 1k/10k/100k |
| 9 | Concurrent processing & recovery | Overlapping reconcile; restart; crash inject | Correctness under concurrency | **IV** ENG-16 in-process; **NE** multi-host |
| 10 | Operational integrations & migration workflow | CLI/API; CVR review; migration planning surfaces | Workflow coverage vs NCCoE “discover→prioritize→migrate” | **DOC/IV** partial; production orchestration **NE** |

## 4. Research case taxonomy (required)

Every scientific accuracy suite must include labeled cases:

| Class | Intent | Example |
|---|---|---|
| Positive / confirmable | Independently verified practical + exact PS | ENG-11 CONFIRMED path |
| Negative / not applicable | Wrong algorithm family or incompatible structure | ML-DSA vs ML-KEM asset |
| Ambiguous / insufficient | Missing parameter metadata | `INSUFFICIENT_EVIDENCE` |
| Contradictory | Conflicting claims or L-FA1 blocks | `CONFLICTING_EVIDENCE` / blocks trusted |
| Theoretical-only | Asymptotic / math without practical elevation | Must not yield CONFIRMED |
| Quarantined / SOURCE_ASSERTION | Untrusted practical assertion | `QUARANTINED_EVIDENCE` / not CONFIRMED |

**FP definition (scientific):** marking `CONFIRMED_APPLICABILITY` when evidence class or match quality forbids it.  
**FN definition (scientific):** failing to surface a warranted confirmed or potential applicability when fixture ground truth requires it (ground truth must be published with the corpus).

## 5. Asset inventory corpus requirements

A documented corpus must include:

- Stable `assetId`s and parameter-set identifiers (not family labels alone).
- Mix of exact, partial, family-only, and metadata-absent assets.
- Provenance notes and duplicate-identity stress rows.
- Size tiers: fixture (n≈12), lab (n≈200), planned stress (1k / 10k / 100k) — **stress tiers NE here**.

Existing project fixtures usable as seeds: Module-LWE/CIRG demos; `examples/*-estate`; ENG-10 12-asset impact fixture.

## 6. CBOM / CBOMkit protocol

1. Export platform CBOM → validate against CycloneDX 1.6 structural rules (**LAB/ST**).
2. Attempt validate/import of `specVersion: "1.7"` — expect explicit reject or documented support (**LAB** planned; support currently 1.6-only).
3. Where available, ingest a CBOMkit/sonar-cryptography 1.6 sample and record preserved `bom-ref`s / unsupported components (**NE** in this pack — requires fixture acquisition).
4. Record producer tool metadata preservation.

## 7. Performance protocol (when authorized to execute at scale)

| Parameter | Requirement |
|---|---|
| Hardware | Record CPU model, cores, RAM, disk type |
| Software | OS, Node version, git SHA, schema version |
| Workload composition | % cert / TLS / source / dep / SSH / CBOM-imported |
| Warm-up | ≥5 iterations discarded |
| Repetitions | ≥30 timed runs for latency distributions where feasible |
| Statistics | median, P95, P99, mean, throughput (ops/s or assets/s) |
| Resources | peak RSS, CPU%, store bytes |
| Tiers | 1,000 · 10,000 · 100,000 assets **if infrastructure permits** |

**BENCH-01 execution status:** microbench + discovery n=200 files **LAB**; CRI impact historical n≤200 **IV/LAB**; tiers 1k/10k/100k **NE**.

## 8. Competitive comparison rules

- Use only **public** documentation / standards for competitors (**ADV**).
- Never infer competitor independent verification from marketing.
- Columns: *Advertised (public)* vs *Independently demonstrated (this product)*.
- Prefer functional capability presence over performance marketing numbers.

## 9. NIST/NCCoE expectation mapping (evaluation axes)

Derived from NCCoE Migration to PQC discovery/inventory guidance (public FAQ / quantum-readiness materials):

| NCCoE-oriented expectation | Benchmark axis |
|---|---|
| Cryptographic inventory across systems/apps/protocols | Discovery coverage |
| Algorithms, protocols, keys (no key material), certificates | Asset model completeness |
| Libraries/versions / CBOM for dependencies | CBOM interop + dep collector |
| Parameters / key lengths / curves | Parameter-specific applicability |
| Hardware roots of trust / HSM | Discovery gap if absent |
| Cryptographic agility assessment | Migration workflow / planning |
| Risk prioritization for PQC migration | Impact + migration planning (not auto-migrate) |
| Vendor/supply-chain embedded crypto | Explicit limitation tracking |

## 10. Reproducibility package checklist

- [ ] Git SHA + schema version  
- [ ] Environment record (this pack § performance report)  
- [ ] Corpus IDs and ground-truth labels  
- [ ] Probe/harness paths for IV evidence  
- [ ] Raw timing JSON for LAB runs  
- [ ] Explicit NE list  

## 11. Stop conditions for this assignment

Publish methodology + reports + recommendations. **Do not** implement product changes, continuous ingestion, Phase 3, or production migration. **Do not** claim 1k/10k/100k performance without executing those tiers.
