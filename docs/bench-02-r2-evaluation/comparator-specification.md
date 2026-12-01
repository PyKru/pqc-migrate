# BENCH-02-R2 Comparator Specification

Comparators consume the **same case annotations** (scientificClass, attackModel, family, parameter sets). They are reproducible rule systems, not marketed as industry SOTA.

## 1. Comparator set

| ID | Role | Description |
|---|---|---|
| `parameter_unaware` | Negative control | Confirms demonstrated attacks regardless of family/PS; weak on standards |
| `transparent_rules` | Rules-based baseline | Explicit rubric on class/attack/family |
| `capable_general_purpose` | Capable structured baseline | Distinguishes math-break vs SCA vs hardness vs wrong family |
| `parameter_aware_with_evidence_qualification` | Ablation | PS awareness + evidence-class gates |
| `platform_944612e` | System under test | Full unmodified CRI path |

## 2. Ablation mapping

| Lever | Isolated by |
|---|---|
| Parameter-set awareness | `parameter_unaware` vs `parameter_aware_with_evidence_qualification` |
| Evidence qualification | `parameter_unaware` vs qualified rules / platform quarantine behavior |
| Theoretical/practical separation | Resource/theory classes → quarantine in rules & platform |
| Attack-model (SCA vs classical demonstrated) | SCA forced quarantine in capable/transparent rules |
| Integrity/mutation | **Not re-tested here** (covered historically in BENCH-02 fixtures; primary corpus focuses on literature applicability) |

## 3. Fairness notes

- Equivalent annotated inputs: yes for rule comparators  
- Equivalent raw PDF bytes to an LLM “SOTA” system: **not evaluated** (no capable LLM baseline executed; would require disclosed model+prompt+seed)  
- Strawman “confirm if ML-KEM-looking” from BENCH-02 is demoted; `parameter_unaware` is retained only as a **negative control**, explicitly labeled  

## 4. Development-split snapshot (provisional labels)

From `metrics.json` (recomputed at freeze+exec):

| System | Outcome match | Critical FPs |
|---|---:|---:|
| Platform 944612e | ~0.78 | **0** |
| parameter_aware_with_evidence_qualification | ~0.90 | 0 |
| transparent_rules / capable_general_purpose | ~0.85 | 0 |
| parameter_unaware (negative control) | ~0.15 | **13** |

Exact figures: see `metrics.json`. These measure agreement with **provisional** labels, not independent human truth.
