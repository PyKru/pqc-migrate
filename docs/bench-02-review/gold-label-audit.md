# BENCH-02-R1 Gold-Label Audit

## 1. Stated protocol vs observed process

Published claim: dual reviewers establish gold **before** platform execution; platform is never the answer key.

Observed:

| Check | Result |
|---|---|
| Final harness writes gold before baseline import | True (code order) |
| Gold stored separately from cases | True (`gold-labels.json`) |
| Reviewers are independent humans | **False** — `BENCH02-Labeler-A/B` created in one `dualLabel()` call |
| Distinct adjudication institution | **False** — `BENCH02-Adjudicator` same generator |
| Label timestamps | 2 unique timestamps across 200 cases (batch automation) |
| Historical tuning without platform peeking | **False** — first-pass platform outcomes drove gold/harness fixes |

**Finding H1/H2:** Independence is procedural theater, not an independent labeling study.

## 2. Disagreements and ambiguity

Exactly **3** disagreements, all isomorphic:

| Case | Gold primary | B position | Adjudication |
|---|---|---|---|
| B02-0076 | NOT_APPLICABLE | Accept NA or INSUFFICIENT | Soft dual-accept |
| B02-0077 | same | same | same |
| B02-0078 | same | same | same |

Confidence mix: HIGH 182 / MEDIUM 18 / LOW 0.

**Finding:** Disagreement surface is tiny and concentrated on taxonomy wording for unrelated assets. No contested cryptanalysis substance appears in adjudication records.

Unsupported certainty risk: **182 HIGH** labels on a design-rule corpus with known post-hoc alignment — HIGH is overused relative to epistemic independence.

## 3. Decision-critical positive applicability (CONFIRMED)

All **30** CONFIRMED gold cases:

- `practicalMode = INDEPENDENT_VERIFIED`
- Exact claim/asset PS match (or multi-asset primary exact cell)
- Categories: PARAM_SPECIFICITY, THEORY_PRACTICAL (elevated), ATTACK_ASSUMPTIONS (non–quantum-favorable), MULTI_ASSET_IMPACT, MUTATION_INVALIDATION, INTEGRITY_RECONCILE (intact path)

Reassessment: positives are **internally consistent** with ENG elevation rules. None are gold-CONFIRMED under quarantine/theory/source-assertion.

**Limitation:** “Independent verification” is a **harness-injected epistemic dimension**, not an external paper-lab confirmation. Positives test policy wiring, not literature truth.

## 4. Pre-execution establishment

| Evidence for pre-execution | Evidence against |
|---|---|
| Separate gold file hashed before eval in final script | Admitted post-first-run gold correction |
| Cases JSON omits gold fields | Soft-match rule encodes known platform behavior on unrelated assets |
| | `expectOutcome()` mirrors product semantics (circular) |

## 5. Unresolved cases

- Soft dual-accept for B02-0076–0078 remains unresolved as a single taxonomy
- Resource-tag cases carry MEDIUM ambiguity notes but identical outcomes
- Contradiction cases noted wiring uncertainty in gold rationale, yet scored as exact CONFLICTING matches after harness fix

## 6. Audit conclusion

Gold labels are a **consistent encoding of product policy fixtures**, dual-signed by automation. They are **not** independently established scientific annotations. Remediation requires external annotators, pre-registration, and prohibition on gold edits after any platform observation (rejected sets may be versioned separately).
