# R4 — Research Assessment and Scientific Validity

**Objective verdict:** PASS WITH LIMITATIONS (High residual)

## Independently reproduced

| Behavior | Result |
|---|---|
| Versioned assessments; supersession marks prior stale | PASS |
| Conflicting assessments coexist | PASS |
| Replication failed/succeeded recorded | PASS |
| High confidence theoretical → practicalFeasibility insufficient_evidence | PASS |
| NOT_REQUIRED → COMPLETED transition blocked | PASS |
| **Create assessment with expertReviewState=COMPLETED** | **FAIL (F-P2-03 High)** |
| **assessmentConfidence=high freely set on weak claim** | **FAIL (F-P2-07 Medium)** |

## Findings

- **F-P2-03:** `assessClaim({ expertReviewState: "COMPLETED" })` succeeds without IN_PROGRESS. Forged completed review.
- **F-P2-07:** Confidence not evidence-gated; remains separable from practicalFeasibility (mitigating) but still misrepresentable.

## Answers

1. Validity from publisher reputation — **Not automatic** in assessment defaults; authenticity copied from disclosure.
2. Confidence misrepresentation — **Possible** (F-P2-07).
3. Conflicting findings preservable — **Yes**.
4. Corrections/retractions — history yes; currentness needs propagate (F-P2-04).
5. Stale as current — **Possible until propagate/detect consumers**.
6. Cross claim-version substitution — assessment binds `claimId` + optional `claimVersion`; wrong-claim rejected by service.
7. Expert review accuracy — **Transition path OK; create-time COMPLETED forgeable**.
