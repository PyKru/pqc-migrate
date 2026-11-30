# Independent Remediation Reverification Probes

Target: ea06838 · Baseline review: 10017a9 · Passed 29 / Failed 0

| ID | Finding | Result | Title |
|---|---|---|---|
| META-01 | META | PASS | HEAD is remediation tip ea06838 |
| F1-R1 | F1 | PASS | Basic substitution blocks extract and assess |
| F1-R2 | F1 | PASS | Same-size content substitution detected |
| F1-R3 | F1 | PASS | Between-stage substitution blocks assessment |
| F1-R4 | F1 | PASS | Post-assessment substitution: passive retrieval vs active consumption |
| F1-R5 | F1 | PASS | Symlink / deletion integrity outcomes |
| F1-R6 | F1 | PASS | Check-then-replace-before-use fails closed (narrowed TOCTOU) |
| F1-R7 | F1 | PASS | Restart cannot restore trust in substituted artifact (active path) |
| F2-R1 | F2 | PASS | Fabricated practical claims[] cannot establish EXACT |
| F2-R3 | F2 | PASS | ML-KEM-512 and ML-DSA-44 sibling isolation |
| F2-R4 | F2 | PASS | Reduced-round does not yield EXACT practical full-round |
| F2-R5 | F2 | PASS | Asymptotic sensational claim stays non-practical EXACT |
| F2-R8 | F2 | PASS | Direct EXACT via assessTechnicalScope refused without authority |
| F3-R1 | F3 | PASS | COMPLETED forgery via create/status/transition/store |
| F3-R3 | F3 | PASS | Empty review refused; fake authenticated source refused; valid attestation works |
| F3-R5 | F3 | PASS | Completed review after artifact substitution |
| F4-R1 | F4 | PASS | Retraction auto-stales assessment/scope without propagate |
| F4-R3 | F4 | PASS | Retraction after expert review invalidates current review |
| F4-R5 | F4 | PASS | Correction stales assessment and blocks scope |
| F4-R6 | F4 | PASS | Retraction staleness survives restart |
| X1 | X | PASS | Substitution + fabricated EXACT claim blocked by integrity |
| X2 | X | PASS | Completed review + substitution cannot authorize EXACT |
| X3 | X | PASS | Retraction + exact-scope reuse blocked |
| X4 | X | PASS | Retraction + expert review cannot authorize current conclusions |
| X5 | X | PASS | Correction prevents reuse; ML-KEM-512 outOfScope includes 768 |
| X6 | X | PASS | Restart keeps retracted assessment stale |
| X7 | X | PASS | Forged COMPLETED+current after retraction rejected by consumption paths |
| X8 | X | PASS | Substitute+retract race fails closed on scope |
| RES-F1-PASSIVE | F1 | PASS | Passive getCase after substitution leaves stale=false until gate |
