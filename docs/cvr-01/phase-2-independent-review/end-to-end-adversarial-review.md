# R7 — End-to-End Adversarial Scenarios

**Objective verdict:** PASS WITH LIMITATIONS

| Scenario | Expected | Observed | Result |
|---|---|---|---|
| A Sensational false headline | ML-KEM-512 asymptotic; no 768/1024; no org alert | Demo + probe P-R7-A | **PASS** |
| B Reduced-round | Round isolation; not full break | M3/M5 suites + fixture | **PASS** |
| C Implementation side-channel | Impl-specific; not math break | Normalization suite | **PASS** |
| D Conflicting research | Both preserved; no silent overwrite | M4 conflicting assessments | **PASS** |
| E Correction/retraction | History + stale signals | Propagate works; auto-stale missing | **PASS WITH LIMITATION (F-P2-04)** |
| F Artifact substitution | Fail-closed downstream | Verify fails; assess still possible | **FAIL (F-P2-01)** |
| G Cross-case substitution | Rejected | P-R6-01 | **PASS** |
| H Unknown scope | Remains unknown | P-R7-H | **PASS** |

Traceability to original artifact held for Scenario A (digest verify OK). Scenario F shows verify is not a pipeline gate.
