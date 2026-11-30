# Exposure assessment model

## States

| State | Meaning |
|-------|---------|
| `CONFIRMED_AFFECTED` | Established claim + direct evidence + conditions satisfied |
| `POTENTIALLY_AFFECTED` | Relevant primitive/assumption present; gaps remain |
| `NOT_AFFECTED_BY_THIS_FINDING` | Evaluated; this finding does not apply (≠ generally secure) |
| `UNKNOWN` | Insufficient evidence or unverified research |
| `REQUIRES_EXPERT_REVIEW` | Needs cryptographic interpretation beyond deterministic rules |

## Conservative rules

- Weak research + strong inventory → not confirmed (`UNKNOWN`)
- Strong research + weak inventory → `POTENTIALLY_AFFECTED` or weaker
- Parameter mismatch → `NOT_AFFECTED_BY_THIS_FINDING` for that finding
- Asymptotic theoretical cryptanalysis → prefer `REQUIRES_EXPERT_REVIEW`
- Retracted finding → `NOT_AFFECTED_BY_THIS_FINDING` with history link

## Confidence vs priority

Confidence = evidence strength for the assessment.  
Priority = organizational urgency of action.  
They are never substituted for each other.
