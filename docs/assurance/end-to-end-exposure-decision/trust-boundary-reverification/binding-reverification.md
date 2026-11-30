# E2E-EXP-03 — Subject binding reverification

(Review finding originally numbered **E2E-EXP-08**.)

## Original attack reproduction

| Case | Result |
|---|---|
| REV-BIND-01 unbound `runAssuranceMigration` rejected | **PASS** |
| REV-BIND-02 matching IDs verify | **PASS** |
| REV-BIND-03 asset substitution at verify rejected | **PASS** |
| REV-BIND-05 replay against other assessment/asset rejected | **PASS** |
| REV-BIND-06 resume with substituted binding rejected | **PASS** |
| REV-BIND-07 authorizeFromRecommendation asset mismatch rejected | **PASS** |
| REV-BIND-08 on-disk binding rewrite fails trust-receipt/commit verify | **PASS** |

**Verdict on original defect:** Remediation **blocks unbound migration and straightforward ID substitution** when the default verify path is used.

## New bypass variant

### REV-BIND-04 — `requireSubjectBinding: false` — **FAIL (High)**

`verifyAssuranceStore({ requireSubjectBinding: false, expectedAssetId: "substituted-asset" })` returned **`verification_true`**.

All expected assessment/asset/finding checks live inside `if (requireSubjectBinding !== false)`. Disabling the flag disables **both** “binding must exist” and “expected IDs must match.”

**Impact:** A caller can verify an operation as successful for a substituted asset by opting out of subject binding enforcement while still passing operation-local authenticity checks.

**Remediation proposal:** Split flags:

1. `requireSubjectBinding` — evidence/manifest must carry binding.  
2. Always enforce `expectedAssessmentId` / `expectedAssetId` / `expectedFindingId` when provided, regardless of (1).  

Prefer removing the opt-out from default public verify, or restrict it to explicit lab-only env.
