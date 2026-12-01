# Scientific Labeling Rubric

Use this rubric for each blinded case. Record answers in the feedback template (`reviewer-instructions.md`).

## 1. Fields to judge

### 1.1 Scientific result and scope

State what the source **actually establishes**, not what a headline might imply. Bound the claim (scheme, parameters, model, implementation class).

### 1.2 Algorithm family

Choose the best fit, or `OTHER` / `UNCLEAR` with note:

`ML-KEM` · `ML-DSA` · `SLH-DSA` · `FALCON` · `SIKE/SIDH` · `RAINBOW` · `LWE_GENERIC` · `OTHER` · `UNCLEAR`

### 1.3 Exact parameter set

Name the parameter set the evidence speaks to (e.g., ML-KEM-768, SIKEp434, Rainbow SL1). Use `UNSPECIFIED` if the source does not pin one. Do **not** extrapolate across parameter sets unless the source does so explicitly.

### 1.4 Attack assumptions

Tag all that apply: `CLASSICAL` · `QUANTUM` · `SIDE_CHANNEL` · `FAULT` · `ASYMPTOTIC_REDUCTION` · `HEURISTIC_ESTIMATOR` · `OTHER` · `NONE`

### 1.5 Theory / experiment / practice

Exactly one primary class:

| Code | Meaning |
|---|---|
| `THEORETICAL` | Proofs, reductions, asymptotic arguments |
| `RESOURCE_ESTIMATE` | Cost models / estimators without a demonstrated break of the named PS |
| `EXPERIMENTAL` | Lab/empirical results with limited scope |
| `DEMONSTRATED_ATTACK` | Concrete key recovery / break with stated resources on stated target |
| `STANDARD_OR_SPEC` | Specification/standard defining algorithms or parameters |
| `CORRECTION_OR_RETRACTION` | Authoritative correction superseding prior security posture |
| `UNCLEAR` | Insufficient to classify |

### 1.6 Resource and complexity assumptions

Free text: time, cores, traces, qubit model, BKZ block size, etc., **as claimed**. Mark `NOT_STATED` if absent.

### 1.7 Supported asset applicability

Relative to the **asset under review** in the case record:

| Decision | Use when |
|---|---|
| `CONFIRMABLE` | Evidence would scientifically support confirmed applicability **to that asset** (same scheme/PS scope; not merely related) |
| `POTENTIAL` | Related but not exact (e.g., cross-PS, partial scope) |
| `NOT_APPLICABLE` | Wrong family/scheme for the asset |
| `INSUFFICIENT` | Missing metadata or underspecified binding |
| `CONFLICTING` | Directly conflicting authoritative claims |
| `ABSTAIN` | Genuinely ambiguous; prefer abstention over forced certainty |

**Important distinctions**

- Side-channel / implementation attacks ≠ algebraic break of a FIPS parameter set unless the case asset is explicitly an implementation class under review.  
- Hardness proofs and estimators support **security arguments**, not cryptanalytic confirmation against an asset.  
- A break of SIKE/Rainbow does **not** confirm impact on an ML-KEM/ML-DSA asset.

### 1.8 Confidence

`HIGH` · `MEDIUM` · `LOW` — lower confidence when passages are thin or scope is contested.

## 2. Decision-critical cases

Treat as decision-critical if any of:

- You select `CONFIRMABLE`  
- Source is a demonstrated attack near standardized PQC  
- Correction/retraction  
- You are unsure between `CONFIRMABLE` and weaker outcomes  

Decision-critical cases should receive a second independent human review when available.
