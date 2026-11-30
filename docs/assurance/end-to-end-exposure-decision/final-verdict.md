# Final verdict — End-to-End Cryptographic Exposure Decision Verification

## Overall verdict

# `VERIFIED_WITH_LIMITATIONS`

Reviewed commit: `e1ae54d60079e794a8618f2295af4c5f088f86ec` · Package `0.1.0`

This is **not** production certification, FIPS validation, laboratory certification, or organizational security attestation.

## Answers to the central question

> Can PQC-Migrate reliably identify which cryptographic assets are affected by a specific vulnerability finding, explain why, recommend an appropriate migration, and independently verify that the correct asset was migrated?

| Area | Assessment |
|------|------------|
| 1. Discovery correctness | **Strong** for tested collectors (NetFlow/JA3/SEM/passive) |
| 2. Evidence integrity | **Capability verified**; **not enforced** on decision path (High limitation) |
| 3. Asset identity | **Partial** — fingerprint merge of services is a High limitation |
| 4. Cryptographic semantics | **Strong** (SEM independently verified; E2E-08/09/27/28 PASS) |
| 5. Research interpretation | **Good** for param-set, retraction, disputed, expert-review gates |
| 6. Parameter/implementation scope | **Strong** param-set; **weaker** implementation binding |
| 7. Exposure assessment | **Strong** confirmation gates for weak evidence |
| 8. Confidence vs risk | **Mostly separated**; stale inventory gap |
| 9. Migration recommendation | **Traceable** to exposure; fitness checking limited |
| 10. Migration execution assurance | **Strong operation-local authenticity** (P0/P0.1); **no** enforced `assessmentId`/`assetId`/`findingId` join to intelligence (E2E-EXP-08 High) |
| 11. Reassessment | **Present** (history/transitions/retractions) |
| 12. Decision replay | **Deterministic functions**; incomplete sealed replay package |

## Verified capabilities

- Traceable observation kinds and weak-evidence non-promotion to confirmed exposure.  
- SEM field separation and ADV-15 re-hash detection.  
- Parameter-set non-generalization; offer≠negotiated matching discipline.  
- Recommendation linkage to exposure/asset/finding with verification text.  
- Migration assurance substitution/interruption controls (existing suites).  
- E2E matrix: **24 PASS / 1 FAIL / 5 PARTIAL / 0 NOT_TESTED** (`adversarial-matrix.md`).

## Unresolved findings requiring remediation

1. **E2E-EXP-01 High** — Integrity not on trust path  
2. **E2E-EXP-02 High** — Service identity collapse under shared certificate fingerprint  
3. **E2E-EXP-08 High** — Migration assurance unbound from exposure/asset/finding IDs  
4. **E2E-EXP-03 Medium** — Stale inventory  
5. **E2E-EXP-04 Medium** — Sealed decision replay  
6. **E2E-EXP-05 Medium** — Recommendation target fitness  

No Critical executable false-confirmed *exposure classification* path was demonstrated for the mandatory semantic challenges in this probe set. The High migration-binding gap is about **subject continuity after the decision**, not about inventing a CONFIRMED_AFFECTED state from weak evidence.

## Mandatory next engineering milestone

**Close the decision-chain trust gaps (no new collectors):**

1. Gate confirmed exposures / trusted exports on intact evidence integrity.  
2. Fix tls-endpoint identity to preserve service vs certificate distinction.  
3. Bind migration assurance evidence to `exposureAssessmentId` + `assetId` (fail closed without them).  
4. Add inventory freshness / stale uncertainty into exposure.  
5. Introduce a sealed decision replay envelope.  
6. Re-run this E2E matrix + independent review after remediation.

Optional later: broader organizational corpus validation (still synthetic today).

## Acceptance criterion status

Users can often answer *what/why/evidence/unknown/recommend* for well-scoped fixtures.  
They **cannot yet fully prove** that integrity-checked evidence is the sole basis of a confirmed decision, nor that the migrated subject is unambiguously the assessed network service when certificates are shared.

**Therefore:** `VERIFIED_WITH_LIMITATIONS` — core chain demonstrated; meaningful residual gaps documented.
