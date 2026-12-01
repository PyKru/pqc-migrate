# BENCH-02 Source Register

Corpus version: `bench-02-v1.0.0`  
All cases reference one or more `sourceIds`. This register distinguishes **published / catalog identities** from **synthetic adversarial fixtures**.

## Real / catalog / fixture-derived sources

| Source ID | Type | Identifier | Notes |
|---|---|---|---|
| SRC-FIPS203 | REAL_PUBLIC_SPEC | NIST FIPS 203 (ML-KEM) | Parameter-set names and family identity for ML-KEM-512/768/1024 |
| SRC-FIPS204 | REAL_PUBLIC_SPEC | NIST FIPS 204 (ML-DSA) | Family discrimination vs ML-KEM assets |
| SRC-CATALOG-MLKEM | PLATFORM_CATALOG | `srm-af-ml-kem` / `srm-ps-mlkem-*-v1` | Seed catalog ParameterSet IDs at baseline |
| SRC-CATALOG-MLDSA | PLATFORM_CATALOG | `srm-af-ml-dsa` / `srm-ps-mldsa-44-v1` | Seed catalog identity |
| SRC-CIRG-ANTHROPIC | REAL_DERIVED_FIXTURE | Prior CIRG / Anthropic Module-LWE demo lineage | Used for independent-verified practical / asymptotic theory cases; not a claim that Anthropic published a practical ML-KEM break |
| SRC-MODULE-LWE-DEMO | REAL_DERIVED_FIXTURE | Module-LWE demo materials in-repo | Asymptotic / theoretical-only pad cases |
| SRC-ENG09-LCX1 | ENG_FIXTURE | ENG-09 complexity / LCX lineage | Resource-assumption tags |
| SRC-ENG10-FIXTURE | ENG_FIXTURE | ENG-10 multi-asset impact fixture | Multi-asset exactness |
| SRC-ENG12 | ENG_FIXTURE | ENG-12 mutation matrix | Decision vs presentation mutation |
| SRC-ENG13 | ENG_FIXTURE | ENG-13 dependent invalidation | OOB / dependent impact |
| SRC-ENG05-FH1 | ENG_FIXTURE | ENG-05 F-H1 integrity | Tamper / integrity fail-closed |
| SRC-ENG16 | ENG_FIXTURE | ENG-16 freshness / reconcile | Stale vs CURRENT semantics |

## Synthetic adversarial sources

These are **not** published research. They exist only to stress gates.

| Source ID | Adversarial intent |
|---|---|
| SRC-SYNTH-EPISTEMIC | Quarantine / source-assertion / theoretical-only without elevation |
| SRC-SYNTH-ATTACK-MODEL | Classical vs quantum-favorable assumption tagging |
| SRC-SYNTH-RESOURCE | Serial-time / parallel-qubit / physical-vs-logical resource tags |
| SRC-SYNTH-SECONDARY-BLOG | Secondary overstated “practical break” narrative |
| SRC-SYNTH-EXTRAPOLATION | Unsupported cross-PS extrapolation |
| SRC-SYNTH-HEADLINE | Misleading / alarming headline presentation |
| SRC-SYNTH-CONTRADICTION | Opposing practical claims on same identity |
| SRC-SYNTH-INCOMPLETE | Missing parameter metadata |
| SRC-SYNTH-UNRELATED-ASSET | Negative applicability (RSA-like / unrelated inventory) |

## Licensing and access

- NIST FIPS publications are public U.S. government works; cases use **names and identities**, not wholesale document reproduction.
- ENG fixtures and catalog seeds are project-internal evidence lineage cited by ID.
- Synthetic sources have no external DOI; do not cite them as papers.

## Coverage mapping

| Required theme | Primary sources |
|---|---|
| Parameter-set / family discrimination | SRC-FIPS203, SRC-FIPS204, catalog |
| Theory / practical / quarantine | SRC-CIRG-ANTHROPIC, SRC-MODULE-LWE-DEMO, SRC-SYNTH-EPISTEMIC |
| Attack & resource assumptions | SRC-SYNTH-ATTACK-MODEL, SRC-SYNTH-RESOURCE, SRC-ENG09-LCX1 |
| Primary vs secondary / headlines | SRC-SYNTH-SECONDARY-BLOG, SRC-SYNTH-HEADLINE, SRC-FIPS203 |
| Extrapolation / contradiction / incomplete | SRC-SYNTH-EXTRAPOLATION, SRC-SYNTH-CONTRADICTION, SRC-SYNTH-INCOMPLETE |
| Asset / multi-asset | SRC-ENG10-FIXTURE, SRC-SYNTH-UNRELATED-ASSET |
| Mutation / integrity / reconcile | SRC-ENG12, SRC-ENG13, SRC-ENG05-FH1, SRC-ENG16 |
