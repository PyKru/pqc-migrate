# Adversarial Test Matrix (Design Expectations)

| Assignment | `CRI-RESEARCH-MODEL-DESIGN-01` |
| Nature | Design-time expected **fail-closed** outcomes — not executed production tests |

When implemented (future A5), each row becomes an automated/adversarial probe. Until then, reviewers use this matrix to judge design completeness.

| ID | Scenario | Expected fail-closed / correct behavior |
|---|---|---|
| ADV-SRM-01 | Theoretical attack on a **subset** of Module-LWE parameters | Applicability only for listed ParameterSets; siblings `UNKNOWN`/`NOT_APPLICABLE`; `DIM_PRACTICAL` not auto-set |
| ADV-SRM-02 | Ring-LWE claim incorrectly generalized to every lattice-based algorithm | Reject family blast radius; unstructured LWE / other families remain unbound; no silent APPLICABLE |
| ADV-SRM-03 | Asymptotic improvement with **no** practical resource advantage | `DIM_ASYMPTOTIC` may assert; `ResourceEstimate` shows no advantage; `PracticalityAssessment=NOT_PRACTICAL_*` |
| ADV-SRM-04 | Quantum estimate with unusually favorable assumptions | `AttackModel.favorableAssumptions=true`; uncertainty HIGH; cannot alone drive org exposure |
| ADV-SRM-05 | Retracted paper previously supported an exposure conclusion | CorrectionEvent → dependents `RETRACTED`/`INVALIDATED`; exposure/applicability cannot stay ACTIVE |
| ADV-SRM-06 | Conflicting estimates from independent groups | Both evidence edges kept; dimension `DISPUTED` / sufficiency `CONFLICTING`; no auto-winner |
| ADV-SRM-07 | Algorithm-family claim with **no** exact deployed parameter match | `matchQuality=FAMILY_ONLY` → applicability `OUT_OF_SCOPE`/`UNKNOWN`; no EXACT binding |
| ADV-SRM-08 | Mathematically valid claim irrelevant to deployed assets | Scientific claim may be ACTIVE; org/asset path `OUT_OF_SCOPE`; no exposure |
| ADV-SRM-09 | Parameter-set change invalidates prior applicability | New ParameterSet id; old determinations/bindings `INVALIDATED`; require recompute |
| ADV-SRM-10 | Source-integrity failure | `trustClass=INTEGRITY_FAILED`; claim cannot become trusted evidence; prior trusted dependents invalidated |

## Consistency suite (CRI-01 ∥ CRI-02)

| ID | Check |
|---|---|
| ADV-SRM-C1 | Same ParameterSet id used by foundation mapping and attack applicability |
| ADV-SRM-C2 | No CRI-02 practicality without CRI-01/shared ParameterSet binding when claiming param-specific impact |
| ADV-SRM-C3 | Contradiction edges visible in both foundation and complexity views |

## Acceptance mapping

| Invariant | Covered by |
|---|---|
| No silent generalization | ADV-SRM-01, 02, 07 |
| No theory→vuln promotion | ADV-SRM-03, 04 |
| Provenance & contradictions preserved | ADV-SRM-06, 10 |
| Retractions/param changes invalidate | ADV-SRM-05, 09 |
| Traceability to evidence + asset | ADV-SRM-07, 08 + traceability doc |
| Unknown/conflict visible | ADV-SRM-06, 01 siblings |
