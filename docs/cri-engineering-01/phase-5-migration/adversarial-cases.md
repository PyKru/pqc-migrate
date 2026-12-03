---
cursor:
  subagentId: "bc-98aa43b8-b633-5919-a16c-8e35d6cae162"
---

# CRI-MIGRATION-02 — Adversarial cases (lab)

Suite: `tests/integration/migration-assurance-multifile-relationships.test.ts`

| Case | Expected |
|---|---|
| Complete lab co-migrate set (cert+tls+app) | Verify **PASS** (lab only) |
| Drop one member bytes | **FAIL** incomplete |
| Rewrite member digest | **FAIL** mismatch |
| Non-synthetic subject binding at create | **THROW** |
| Flip `approvalImpliesVerified` on evidence | **FAIL** honesty |
| Relationship present without member bytes in store verify | **FAIL** |
| Recommendation / complete relationship present | Still **≠** approval / verified helpers |

Prior ADV-001…003 / P0.1 / subject-binding suites must remain green (not reopened).
