# F1 — Artifact Integrity Review

**Independently closed:** Yes (active paths)  
**Residual:** Medium — passive retrieval

## Evidence

| Probe | Result |
|---|---|
| F1-R1 basic sub | PASS — extract+assess blocked |
| F1-R2 same-size | PASS — SUBSTITUTED + blocked |
| F1-R3 between-stage | PASS |
| F1-R4 post-assess | PASS — active scope blocked + stale; passive stale=false before gate |
| F1-R5 symlink/delete | PASS |
| F1-R6 race narrowed | PASS — residual TOCTOU documented |
| F1-R7 restart | PASS — active path |

## Residual finding R-IRRE-01 (Medium)

**Passive `getCase` after substitution leaves `assessment.stale=false` until an integrity gate runs.**  
Active extract/assess/scope/completeExpertReview fail closed and then mark stale. Any consumer that treats raw loaded assessments as current without revalidation remains unsafe.

## TOCTOU

Sequential `lstat`+`readFileSync` — privileged concurrent writer during a single read not eliminated (accepted Medium/Informational residual, same class as remediation docs).
