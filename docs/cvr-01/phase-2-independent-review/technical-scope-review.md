# R5 — Technical Scope Assessment

**Objective verdict:** PASS WITH LIMITATIONS (High residual)

## Independently reproduced

| Behavior | Result |
|---|---|
| EXACT refused without parameter set | PASS |
| Unknown parameter remains unknown (Scenario H) | PASS |
| ML-KEM-512 outOfScope includes 768/1024 | PASS |
| No organizational alert / exposure APIs in Phase 2 pipeline | PASS (`organizationalAlertEmitted: false`) |
| Adversarial practical `claims[]` → EXACT + affected | **FAIL (F-P2-02)** |
| Retraction without propagate leaves stale=false | **FAIL (F-P2-04)** |
| propagate marks stale | PASS (P-R5-01b) |

## Organizational boundary

Independently inspected: Phase 2 research module does not call exposure/risk/migration APIs. CLI research commands do not emit org vulnerability verdicts. **Pass** for Phase 2 non-goals.

## Answers

Scope can exceed body evidence when `claims[]` overstates (F-P2-02). Unknown preserved when claims say unknown. Retracted findings can appear current without propagate (F-P2-04).
