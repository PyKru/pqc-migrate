# BENCH-02-R1 Generalization Plan

**Status:** plan only — not authorized as BENCH-03/04 implementation in this assignment.

## 1. Why generalization is not evidenced now

- Fixture/template leakage (see `leakage-analysis.md`)
- Design-rule gold with post-hoc alignment
- ML-KEM-centric, pad-inflated n
- Structured claim injection instead of evidence parsing
- No sealed unseen-source evaluation

## 2. Recommended evaluation stages

### Stage A — Deduplicated fixture regression (retain)

Keep BENCH-02 v1.0.0 frozen as an engineering pack. Publish an **effective-n** appendix collapsing near-duplicates. Do not brand Stage A as literature intelligence.

### Stage B — Sealed holdout H-SEAL-01 (required for limited generalization)

| Requirement | Spec |
|---|---|
| Size | ≥50 cases (target 100) |
| Sources | DOIs/URLs absent from BENCH-02 SRC register |
| Labeling | ≥2 external reviewers; adjudication logged; platform blinded |
| Freeze | Hash gold before any baseline run; escrow |
| Tasks | Applicability outcome + PS scope + theory/practical class |
| Metrics | Confirmed precision/recall; critical FP list; exact-label κ |
| Pass bar (suggested) | Critical FP rate CI upper bound ≤ pre-registered threshold; no silent gold edits |

### Stage C — Unseen-source literature sample (scientific claim gate)

- Stratify by venue (eprint, conference, NIST reports, blogs)
- Include retracted/corrected/conflicting threads with primary passages
- Measure claim extraction from text separately from impact adjudication
- Compare against a **competent** baseline (human checklist and/or non-naive rules/LLM rubric), not strawman confirmers

### Stage D — Cross-family / cross-schema transfer

- Families beyond ML-KEM/ML-DSA
- Hybrid deployments; incomplete SBOMs; multilingual abstracts
- Only after Stages B–C

## 3. Pre-registration checklist

1. Written protocol with outcome definitions frozen  
2. Annotator instructions and conflict taxonomy  
3. Holdout hash published or escrowed  
4. Analysis code frozen (metrics + CI method)  
5. Explicit non-goals (no certification claims)

## 4. Relationship to BENCH-03 / BENCH-04

This document **does not authorize** BENCH-03 or BENCH-04. It recommends that any next scientific benchmark authorization require Stage B at minimum, with remediation of HIGH findings from `independent-review.md`.

## 5. Immediate recommendation to decision-makers

| Use of BENCH-02 today | Allowed? |
|---|---|
| Regression evidence for epistemic/PS/integrity gates at `944612e` | Yes, with limitations |
| Evidence of independent scientific research intelligence | **No** — remediation required |
| Competitive superiority vs SOTA | **No** |
| Proceed to BENCH-03 without holdout redesign | **No** (recommendation) |
