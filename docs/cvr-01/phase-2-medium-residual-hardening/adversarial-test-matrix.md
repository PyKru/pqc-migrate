# Adversarial Test Matrix

Suite: `tests/unit/cvr/phase2-medium-residual-hardening.test.ts`

| ID | Property |
|---|---|
| M1-R1 | getCase metadata-only; inspect SUBSTITUTED |
| M1-R2 | prior inspect cannot authorize after modify |
| M1-R3 | MISSING explicit |
| M1-R4 | same-size SUBSTITUTED |
| M1-R6 | non-authoritative + revalidate persists stale |
| M2-R1 | store rejects COMPLETED without record |
| M2-R2 | digest mismatch → STALE |
| M2-R6 | retraction → not current |
| M3 | Option A bytes returned |
| M3-R1 | extract fail-closed after substitute |
| M4-R1 | CLAIMED_UNAUTHENTICATED terminology |
| X1 | substitute → non-authoritative + review stale |
| X2 | forged AUTHENTICATED_HUMAN → INVALID |

X3–X10 partially covered by High remediation harness + historical suites; full process-parallel race not claimed.
