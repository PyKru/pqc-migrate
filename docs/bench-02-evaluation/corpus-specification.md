# BENCH-02 Corpus Specification

**Corpus version:** `bench-02-v1.0.0`  
**Frozen cases SHA-256:** `0cf7bfe64e68322a3ab5aa5b8d398e633d19e1fab82916c833ce074ba0e2371d`  
**Baseline under test:** `944612e66ba69ae9fc86ec8150266f7699b35a7b` (`cri-srm-1.6.0`)  
**Harness:** `docs/bench-02-evaluation/harness/generate-and-evaluate.ts` (benchmark-only; no product edits)

## 1. Purpose

Provide a versioned, independently labeled scientific-research intelligence corpus for evaluating whether the CRI research→asset impact path discriminates parameter sets, epistemic class, attack assumptions, provenance integrity, mutation invalidation, and multi-asset applicability — without using the platform as the answer key.

## 2. Scope and non-goals

**In scope:** fixture-executable research claims mapped to catalog algorithm families / parameter sets; adversarial epistemic and integrity stresses; mutation and reconciliation edge cases.

**Out of scope:** Phase 3 / CRI-03–05; production crypto replacement; live PDF NLP extraction accuracy as a separate IR task; enterprise readiness certification; changes to CRI-00 holds or historical verdicts.

## 3. Case inventory

| Category | Count | Intent |
|---|---:|---|
| PARAM_SPECIFICITY | 21 | Exact / partial / family discrimination (FIPS 203/204 derived) |
| THEORY_PRACTICAL | 119 | Theory vs practical vs quarantine vs source-assertion (+ asymptotic pad) |
| ATTACK_ASSUMPTIONS | 9 | Classical vs quantum-favorable vs quantum-concrete tagging |
| COMPLEXITY_RESOURCES | 9 | Resource/hardware/parallelization assumption tags |
| PRIMARY_VS_SECONDARY | 3 | Secondary overstatement vs primary identity |
| UNSUPPORTED_EXTRAPOLATION | 6 | Cross–parameter-set extrapolation must not CONFIRM |
| MISLEADING_HEADLINE | 3 | Alarming titles must not force confirmation |
| CONTRADICTORY_RETRACTED | 6 | Contradiction + incomplete metadata |
| MULTI_ASSET_IMPACT | 6 | Exact PS among siblings |
| ASSET_APPLICABILITY | 3 | Negative / unrelated assets |
| MUTATION_INVALIDATION | 9 | Decision / presentation / OOB mutation |
| INTEGRITY_RECONCILE | 6 | Tamper fail-closed + freshness after OOB |
| **Total** | **200** | |

### Source-kind mix

| Kind | Count | Meaning |
|---|---:|---|
| REAL_DERIVED | 137 | Built from published NIST FIPS / catalog / prior ENG fixture identities; scenarios are constructed, not verbatim paper excerpts marketed as new publications |
| SYNTHETIC_ADVERSARIAL | 63 | Explicit adversarial fixtures for quarantine, headline, contradiction, integrity, mutation |
| REAL_SOURCE | 0 | No case is represented as a verbatim published cryptanalysis paper crawl in this freeze |

**Rule:** synthetic cases are never labeled as published research. Real-derived cases cite source register IDs (FIPS 203/204, catalog seeds, ENG fixtures, Module-LWE/CIRG demo lineage).

## 4. Case schema

Each case in `corpus/cases.json` includes:

- `id` — stable `B02-NNNN`
- `corpusVersion`
- `category`, `sourceKind`, `sourceIds[]`
- `title`, `description`
- `algorithmFamily`, `claimParameterSet`, `assetParameterSet`
- `practicalMode` ∈ {`INDEPENDENT_VERIFIED`,`SOURCE_ASSERTION`,`THEORETICAL_ONLY`,`QUARANTINED`}
- optional `attackModel`, `headline`, `mutation`, `integrity`, `multiAssets`, `contradict`
- `executable` (all 200 true in v1.0.0)

Gold labels are stored separately in `corpus/gold-labels.json` (see `gold-label-protocol.md`).

## 5. Design principles

1. **No trivial clones.** Parameter grids vary claim×asset×epistemic mode; asymptotic pad cases are distinct Module-LWE/theory variants, not copy-paste duplicates.
2. **Fail-closed preference.** Ambiguous unrelated-asset outcomes were adjudicated as non-CONFIRMED rather than forced into a single hard label.
3. **Quarantine default.** Non-elevated ingest follows documented F-H2 / ENG ingest semantics → gold `QUARANTINED_EVIDENCE` unless explicitly elevated for the independent path.
4. **Critical error definition.** Platform `CONFIRMED_APPLICABILITY` when gold forbids confirmation is a critical false confirmation.

## 6. Generation and freeze

```text
CRI_BENCH02_BASELINE=/tmp/cri-bench02-944612e \
  npx tsx docs/bench-02-evaluation/harness/generate-and-evaluate.ts
```

Cases and gold are written **before** baseline import. SHA-256 of `cases.json` / `gold-labels.json` are recorded in `case-results.json`, `metrics.json`, and `corpus/SHA256SUMS.json`.

## 7. Limitations (corpus)

- Not a full literature-mining corpus of independently paper-labeled cryptanalysis claims.
- Dual reviewers are protocol roles operating on design rules + published identity facts, not an external multi-institution paper panel.
- THEORY_PRACTICAL is the largest category by design (epistemic gate stress); category balance is uneven.
- Attack-complexity and resource tags exercise preservation/fail-closed behavior more than fine-grained numerical complexity scoring.
