# CRI-03 Architecture — Diversity under existing CRI SRM

| Field | Value |
|---|---|
| Capability | `CRYPTO-DIVERSITY-INTEL` |
| Authorization | `CRI_03_AUTHORIZED` |
| Reuses | CRI shared research model (`cri-srm-1.6.0`) entities |
| A1 custody | `ADVANCED_NOT_COMPLETE` — not complete |
| CRI-00 | `EXTERNAL_HOLD`; owners `OWNER_UNKNOWN`; `ACCEPTED_RISK=0` |
| Self-check | **NOT APPROVED** — tip honesty land; store IR **PASS_WITH_LIMITATIONS** ([`independent-review.md`](./independent-review.md)) |

## Design stance

CRI-03 does **not** invent a parallel taxonomy. It analyzes existing SRM entities:

`AlgorithmFamily` / `ParameterSet` → `SecurityAssumption` → `ProblemFamily` → `MathematicalFoundation` (+ optional `InventoryBinding` footprint).

## Outputs

1. **Dependency graph** — nodes/edges spanning families, parameter sets, assumptions, problem families, foundations, attack models, and inventory assets.
2. **Foundation concentration** — per-foundation share of catalog families and inventory assets.
3. **Shared-assumption clusters** — families that share a problem family / foundation; flags **name diversity without mathematical independence**.
4. **Shared attack dependency** — attack models linked through shared assumptions.
5. **Standardization maturity** — coarse labels (`STANDARDIZED` / `CANDIDATE` / `EXPERIMENTAL` / `UNKNOWN`) from catalog identity metadata only.
6. **Alternative-family assessment** — which recommended PQC foundation classes are present vs absent (SYM excluded).
7. **Concentration risk** — `LOW` | `MODERATE` | `HIGH` | `CRITICAL` | `INSUFFICIENT_DATA` with evidence reasons.

## Normative acceptance

Meaningful concentration risk identified with evidence. **Different algorithm names ≠ mathematical independence.**

Example: ML-KEM + ML-DSA → distinct product names, shared Module-LWE / LATTICE → independence fallacy detected; concentration risk elevated.

## Explicit non-goals (this slice)

| Out | Owner later |
|---|---|
| Hybrid combiner security | CRI-04 |
| Replacement / agility planning | CRI-05 |
| Org criticality mapping | Separate org-context auth |
| Math hardness validation | Never claimed by CRI analysis |
| A1 custody completion | N-CRCR7-A1 track (still ADVANCED_NOT_COMPLETE) |
