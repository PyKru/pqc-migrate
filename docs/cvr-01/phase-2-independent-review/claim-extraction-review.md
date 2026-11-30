# R2 — Claim Extraction Integrity

**Objective verdict:** PASS WITH LIMITATIONS (High residual)

## Model under review

Extraction reads JSON artifact `claims[]` (or caller `structuredClaims`). Prose-only / headline-only refuses invention. Origins: `DIRECTLY_STATED` | `STRUCTURALLY_EXTRACTED` | `MODEL_ASSISTED` | `HUMAN_REVIEWED` | `UNKNOWN`. Automated paths can refuse false `HUMAN_REVIEWED`.

## Independently reproduced

| Case | Result |
|---|---|
| Headline-only → no invented claims | PASS |
| False HUMAN_REVIEWED refused when gated | PASS |
| Cross-case evidence ref → `CROSS_CASE_ISOLATION` | PASS |
| Multiple claims isolated (RSA vs ECDH fixture) | PASS |
| Scenario A: structured asymptotic claim, headline warning | PASS |
| **`claims[]` PRACTICAL_ATTACK contradicting body → accepted; scope EXACT/affected** | **FAIL (F-P2-02)** |

## Finding F-P2-02 (High)

Allowlisted artifact with body text denying practical attack but `claims[]` asserting `PRACTICAL_ATTACK_DEMONSTRATED` is ingested and normalized as practical, then scoped `EXACT` / `affected`. No body corroboration check. Downstream consumers can treat this as an evidence-backed practical break.

## Answers

1. Unsupported claim entry — **Yes, via adversarial `claims[]`** (trusted as structural source).
2. Model→human mislabel — **Blocked when `refuseHumanReviewedLabel`**.
3. Detach from evidence — evidence refs required; content not semantically validated.
4. Limitations — preserved when present in claim fields; not inferred from body footnotes.
5. Multiple claims isolated — **Yes** for distinct claim records.
6. Headline vs result — **Yes** for Scenario A when `claims[]` is honest.
