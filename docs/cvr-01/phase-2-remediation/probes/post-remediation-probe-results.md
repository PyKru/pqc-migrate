# Independent review probe results

Commit: `dd24a622756b2bbdb2fb732a41215f7818e05b39`
Passed: 14 / Failed: 0

## P-R1-01 — PASS (Medium if fail)

**Local allowlisted ingest labeled AUTHENTICATED (not ALLOWLISTED_LOCAL)**

- Expected: Local fixture success should not claim AUTHENTICATED in the cryptographic sense; ALLOWLISTED_LOCAL or equivalent preferred
- Actual: authenticityAssessment=ALLOWLISTED_LOCAL

## P-R1-02 — PASS (High if fail)

**Artifact substitution: verify fails but downstream claim/assess still possible**

- Expected: Authoritative verification failure should fail-closed for claim extract/assess/scope
- Actual: verify.ok=false; assessOkAfterFail=false; extractAttempted=false

## P-R2-01 — PASS (High if fail)

**Structured claims[] can assert PRACTICAL_ATTACK without body corroboration**

- Expected: Platform should reject or mark UNSUPPORTED when claims[] contradicts body, or require HUMAN_REVIEWED
- Actual: outcome=PRACTICAL_ATTACK_DEMONSTRATED; scopeConfidence=REQUIRES_EXPERT_REVIEW; relationship=requires_expert_review

## P-R3-01 — PASS (Medium if fail)

**ML-DSA-44 does not auto-exclude ML-DSA-65/87 in outOfScope**

- Expected: Parameter-set isolation for ML-DSA siblings like ML-KEM
- Actual: outOfScope=["ML-KEM / Kyber KEMs","ML-DSA-65","ML-DSA-87"]

## P-R3-02 — PASS (High if fail)

**THEORETICAL outcome stays theoretical (not practical)**

- Expected: theoreticalOnly true; practical deployment out of scope
- Actual: theoreticalOnly=true; outcome=THEORETICAL_CRYPTOANALYSIS

## P-R4-01 — PASS (High if fail)

**Assessment can be created with expertReviewState=COMPLETED without transition path**

- Expected: COMPLETED should require prior IN_PROGRESS or explicit gated completion API
- Actual: create refused: cannot create assessment with expertReviewState COMPLETED or IN_PROGRESS — use completeExpertReview

## P-R4-02 — PASS (Medium if fail)

**High assessmentConfidence accepted for unknown-parameter unsupported claim**

- Expected: Confidence elevation without supporting evidence should be refused or capped
- Actual: assessmentConfidence=medium; substantiation=insufficient_evidence

## P-R5-01 — PASS (High if fail)

**Retraction does not auto-persist stale=true until propagateDisclosureChange**

- Expected: Retraction/correction should immediately mark assessments/scopes stale or block current reads
- Actual: persisted.stale=true; detectStaleCount=1

## P-R5-01b — PASS (Medium if fail)

**propagateDisclosureChange marks assessments stale after retraction**

- Expected: stale=true after propagate
- Actual: stale=true

## P-R5-02 — PASS (High if fail)

**EXACT scope refused when parameter set unknown**

- Expected: INVALID_ARGUMENT / refusal
- Actual: refused=true

## P-R6-01 — PASS (Critical if fail)

**Cross-case evidence reference rejected**

- Expected: CROSS_CASE_ISOLATION
- Actual: rejected=true

## P-R7-A — PASS (Critical if fail)

**Scenario A sensational headline bounded to ML-KEM-512 asymptotic**

- Expected: ML-KEM-512 only; asymptotic; 768/1024 out; no org alert; evidence ok
- Actual: {"ps":"ML-KEM-512","outcome":"ASYMPTOTIC_RESULT","out":["ML-DSA / Dilithium signatures","other ML-KEM parameter sets not named","ML-KEM-768","ML-KEM-1024","practical deployment compromise"],"alert":false,"evidence":true}

## P-R7-H — PASS (High if fail)

**Scenario H unknown parameter set remains unknown**

- Expected: parameterSet undefined; confidence not EXACT
- Actual: parameterSet=undefined; confidence=UNKNOWN

## P-R4-03 — PASS (High if fail)

**Transition NOT_REQUIRED → COMPLETED blocked**

- Expected: blocked
- Actual: blocked=true
