# CRI-01 Scientific Claim Semantics

| Field | Value |
|---|---|
| Assignment | `CRI-01-ARCHITECTURE-PROPOSAL-01` |
| Status | **Proposal only — not implemented** |

## Purpose

Prevent conflation of distinct scientific and operational meanings. A single headline must expand into **orthogonal dimensions** with explicit unknown/disputed/conditional states.

## Claim dimensions (orthogonal)

| Dimension | Code | Meaning |
|---|---|---|
| Mathematical theorem | `DIM_THEOREM` | Proven statement in a formal/math sense (as claimed by source) |
| Asymptotic complexity | `DIM_ASYMPTOTIC` | Big-O / scaling result |
| Concrete resource estimate | `DIM_CONCRETE` | Numeric time/memory/qubit/circuit estimates |
| Classical attack | `DIM_CLASSICAL` | Attack in classical model |
| Quantum attack | `DIM_QUANTUM` | Attack needing quantum resources / model |
| Heuristic attack | `DIM_HEURISTIC` | Non-proven / heuristic analysis |
| Proven algorithmic improvement | `DIM_ALG_IMPROVEMENT` | Demonstrable algorithm advance vs baseline |
| Practical exploitability | `DIM_PRACTICAL` | Feasible against real deployments under stated assumptions |
| Parameter-specific applicability | `DIM_PARAM_APPLICABILITY` | Holds for which ParameterSets |
| Organizational exposure | `DIM_ORG_EXPOSURE` | **Out of CRI-01 authorization** — reserved; must not be auto-filled from theory |

**Hard rule:** Populating `DIM_ASYMPTOTIC` or `DIM_THEOREM` must **never** automatically set `DIM_PRACTICAL` or `DIM_ORG_EXPOSURE`.

## Epistemic states (per dimension)

| State | Meaning |
|---|---|
| `UNKNOWN` | No asserted value |
| `ASSERTED_UNVERIFIED` | Source asserts; not independently verified |
| `CONDITIONALLY_ASSERTED` | Holds only under listed conditions |
| `DISPUTED` | Credible conflict among sources |
| `INDEPENDENTLY_SUPPORTED` | Independent analysis/reproduction exists (evidence-linked) |
| `REFUTED` | Contradicted with stronger evidence |
| `RETRACTED` | Source retracted/corrected away |
| `NOT_APPLICABLE` | Dimension does not apply to this claim object |

## Applicability determination states

For claim × parameter set × attack model:

`APPLICABLE` · `NOT_APPLICABLE` · `CONDITIONAL` · `DISPUTED` · `UNKNOWN` · `UNVERIFIED`

## Validation scenarios (required distinctions)

### 1. Theorem, no practical attack

| Dimension | State / value |
|---|---|
| `DIM_THEOREM` | `ASSERTED_UNVERIFIED` or `INDEPENDENTLY_SUPPORTED` |
| `DIM_PRACTICAL` | `NOT_APPLICABLE` or explicit negative |
| `DIM_ORG_EXPOSURE` | Must remain unset / `UNKNOWN` |

### 2. Asymptotic quantum improvement, enormous concrete cost

| Dimension | State / value |
|---|---|
| `DIM_ASYMPTOTIC` | Asserted improvement |
| `DIM_QUANTUM` | Asserted |
| `DIM_CONCRETE` | Galactic / infeasible under cited estimates |
| `DIM_PRACTICAL` | Not demonstrated |

### 3. Classical improvement on one parameter set only

| Dimension | State / value |
|---|---|
| `DIM_CLASSICAL` | Asserted |
| `DIM_PARAM_APPLICABILITY` | Applicable to set A; `NOT_APPLICABLE` to set B |

### 4. Theoretical result, disputed standardized applicability

| Dimension | State / value |
|---|---|
| `DIM_ALG_IMPROVEMENT` | Asserted |
| Applicability to ML-KEM/ML-DSA sets | `DISPUTED` or `CONDITIONAL` |

### 5. Reproduced practical attack on a specific parameter set

| Dimension | State / value |
|---|---|
| `DIM_PRACTICAL` | `INDEPENDENTLY_SUPPORTED` with reproduction evidence |
| `DIM_PARAM_APPLICABILITY` | Only listed sets |
| Sibling sets | Not auto-included |

### 6. Retracted or corrected claim

| Dimension | State / value |
|---|---|
| All prior assertions | Superseded; `RETRACTED` / correction linkage |
| CVR | Use existing correction/retraction provenance paths |

## CIRG / Anthropic lattice case (semantic fit)

Using CIRG’s **30 Nov 2026** public assessment as a **conceptual** fixture (not an independent verification of unpublished math):

| CIRG distinction | Dimension mapping |
|---|---|
| Structured vs unstructured scope | Foundation subclass + applicability |
| Module-LWE / Ring-LWE | ProblemFamily |
| Asymptotic vs concrete | `DIM_ASYMPTOTIC` vs `DIM_CONCRETE` |
| ML-KEM / ML-DSA parameter conclusions | Per-`ParameterSet` applicability |
| Fixed ring degree vs module rank | `AlgebraicStructure` fields |
| Quantum resource assumptions | `AttackModel` + `DIM_QUANTUM` / `DIM_CONCRETE` |
| Missing independent reproduction | Epistemic `ASSERTED_UNVERIFIED` / uncertainty flags |

**Forbidden outputs from this fixture alone:** “ML-KEM practically broken”; “independently verified Anthropic proof”; organizational vulnerability auto-score.

## Relationship to CRI-02

Multidimensional attack-complexity evidence states in the roadmap (`THEORETICAL`, `ASYMPTOTIC`, `CONCRETE_ESTIMATE`, …) are **consumers** of these dimensions. CRI-02 remains unauthorized; CRI-01 must not implement CRI-02 scoring.
