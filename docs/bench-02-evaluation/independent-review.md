# BENCH-02 Independent Review

**Reviewer role:** `BENCH02-Protocol-Inspector`  
**Scope:** evaluation protocol, selected cases, gold-label sample, metrics defensibility  
**Corpus:** `bench-02-v1.0.0`  
**Baseline:** `944612e` / `cri-srm-1.6.0`  
**Date:** 2026-12-01

## 1. Review questions

1. Were gold labels established without using platform outputs as the answer key?
2. Is the corpus honestly labeled (real-derived vs synthetic)?
3. Are critical false confirmations correctly defined and investigated?
4. Are aggregate scores accompanied by confusion matrices and per-category breakdowns?
5. What scientific claims are **not** supported by this benchmark?

## 2. Protocol inspection

| Check | Finding |
|---|---|
| Pre-eval gold write + hash | **Pass** — harness writes and hashes cases/gold before baseline import |
| Dual labeling | **Pass with limitation** — two protocol roles + adjudication; not an external paper panel |
| Disagreement recording | **Pass** — 3 unrelated-asset disagreements retained with MEDIUM confidence |
| Quarantine semantics | **Pass** — gold aligned to documented F-H2 non-elevation → `QUARANTINED_EVIDENCE` |
| Product immutability | **Pass** — evaluation against detached `944612e` worktree; assignment did not patch product |
| Critical FP definition | **Pass** — platform CONFIRMED when gold forbids |

## 3. Case sample review

Sampled IDs spanning categories: `B02-0001` (exact confirm), `B02-0010` (partial/theory grid), `B02-0022` (family mismatch), theory/quarantine modes, `PRIMARY_VS_SECONDARY`, `MISLEADING_HEADLINE`, contradiction + missing metadata, multi-asset, `B02-0076` (adjudicated), mutation matrix, integrity tamper.

Findings:

- Parameter identity cases correctly ground in FIPS 203/204 naming via source register.
- Synthetic adversarial cases are explicitly `SYNTHETIC_ADVERSARIAL` — not misrepresented as papers.
- Gold for non-elevated theory correctly refuses CONFIRMED.
- Soft match policy for `B02-0076`–`0078` is disclosed; does not hide a confirmation FP.

## 4. Metrics defensibility

- Confusion matrix and `byCategory` present; aggregate alone is not the sole reported figure.
- Ablations show naive PS/family/headline matchers produce **143–161** critical FPs vs **0** for the platform on this gold — supporting a differentiated claim **on this fixture corpus**.
- `outcomeMatchRate: 1.0` includes 3 adjudicated soft matches; exact-label agreement is 197/200 (98.5%) if soft matches are excluded — both figures should be cited.

## 5. Limitations the inspector requires to be published

1. **Corpus type:** design-rule / fixture corpus with real-derived identities + synthetic adversaries — not a large independently annotated literature sample.
2. **Claim extraction P/R:** structured harness claims; raw-text extraction quality is **not** measured here.
3. **Reviewer independence:** protocol roles, not external cryptographers double-blind labeling PDFs.
4. **Circularity risk:** gold encodes the same ENG epistemic policy the platform implements; agreement shows **policy fidelity + parameter gating**, not discovery of novel cryptanalysis truth.
5. **Category imbalance:** THEORY_PRACTICAL dominates count; use per-category tables.

## 6. Inspector verdict

| Claim | Verdict |
|---|---|
| Reproducible frozen corpus with separate gold | **Supported** |
| Zero critical false confirmations on this corpus | **Supported** |
| Parameter-aware + epistemic controls beat naive confirmers (ablation) | **Supported on this corpus** |
| Differentiated scientific research intelligence vs all possible literature tasks | **Not demonstrated** |
| Enterprise readiness / independent certification | **Not demonstrated** (out of scope) |

**Overall:** BENCH-02 evidence is suitable to support a **limited, fixture-bound** differentiation claim with published limitations. It is **not** suitable to claim general literature-intelligence supremacy or certification.
