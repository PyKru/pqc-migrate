# Blinded Pilot Review Plan

## 1. Goal

Run a **small** dual-human pilot on a subset of the 50 primary cases to test rubric clarity and reviewer burden **before** full-corpus labeling. Pilot success is methodological — **not** product validation.

## 2. Proposed pilot size

| Item | Target |
|---|---|
| Cases | **10** (≈20% of corpus) |
| Clusters represented | ≥6 |
| Dual reviewers | 2 independent humans |
| Time | ~4–8 hours per reviewer |

## 3. Suggested pilot case set (from public inventory)

Selected for diversity of scientific class and family; IDs from R2 corpus / `blinded-cases.json`:

| Case ID | Pool | Intent |
|---|---|---|
| R2P-001 | A | FIPS 203 parameter definition (standard) |
| R2P-005 | A | FIPS 204 vs ML-KEM asset (family mismatch) |
| R2P-008 | A | Albrecht-style LWE resource estimate |
| R2P-010 | A | Module-LWE classical hardness (theoretical) |
| R2P-011 | A | Castryck–Decru SIKE break vs ML-KEM asset (negative) |
| R2P-015 | A | Beullens Rainbow break vs ML-* asset (negative) |
| R2P-018 | A | SCA on Kyber512 (implementation vs algebraic) |
| R2P-024 | A | Kyber Round-3 spec security posture |
| R2P-028 | A | Falcon spec vs ML-KEM asset (negative) |
| R2P-045 | B* | Holdout-candidate resource estimate (ePrint 2025/2195) — **disclose NOT_SEALED** |

\*Pool B included only with explicit disclosure that holdout custody is **not sealed**; alternatively replace R2P-045 with another Pool A case (e.g. R2P-022 Dilithium SCA) if steward wants zero Pool B in pilot.

Steward should verify these IDs still match titles in `docs/bench-02-external-review/blinded-cases.json` before invitations (IDs are stable in the frozen R2 corpus).

## 4. Blindness and materials

After COI + confirmation only:

1. Pilot subset export from blinded packet (no platform outcomes)  
2. `scientific-labeling-rubric.md` + `reviewer-instructions.md`  
3. Feedback template blocks  

Forbidden pre-label: R2 provisional gold, platform `case-results`, expected applicability.

## 5. Adjudication

Use `docs/bench-02-external-review/adjudication-template.md` for disagreements. Do not force consensus on genuine ambiguity.

## 6. Pilot exit criteria (process)

| Criterion | Pass bar |
|---|---|
| Two humans complete all pilot cases | Required |
| Rubric ambiguity notes collected | Required |
| COI/recusal honored | Required |
| Platform still unseen at initial label | Required |
| Verdict upgrade to independently validated | **Not a pilot goal** |

## 7. After pilot

Steward decides whether to expand to full 50-case dual review and/or establish a **new** dual-control sealed holdout. EXT-SCI-02 does not authorize that expansion by itself.
