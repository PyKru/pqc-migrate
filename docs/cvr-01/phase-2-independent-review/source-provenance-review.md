# R1 — Source Provenance and Artifact Integrity

**Objective verdict:** PASS WITH LIMITATIONS

## Inspected path

`registry → allowlist roots → local read → artifact store → digest → disclosure → verifyDisclosureArtifact`

## Independently reproduced

| Probe | Result |
|---|---|
| Unknown / disabled source rejected | PASS (suite + inspection) |
| Symlink / path escape / oversized / malformed JSON | PASS (Phase 2 M1 suite) |
| Duplicate digest returns existing | PASS |
| Digest mismatch after modify | PASS (`verify.ok=false`) |
| Scenario A preserves artifact + digest | PASS (demo + CLI) |

## Findings

- **F-P2-05 (Medium):** Successful local allowlisted ingest sets `authenticityAssessment=AUTHENTICATED` rather than `ALLOWLISTED_LOCAL`. Allowlisting is conflated with a stronger authenticity word. Scientific validity remains separate in assessments, but metadata wording can mislead consumers.
- **F-P2-01 (High):** After artifact substitution, verification fails, but `extractClaimsFromDisclosure(..., { structuredClaims })` and `assessClaim` still succeed. Pipeline/`runResearchPipeline` records verify result but does **not** fail-closed. Scenario F expected fail-closed for downstream ops.

## Answers

1. Original bytes preserved under case artifacts — **Yes**.
2. Verification recomputes digest from stored bytes — **Authoritative at verify call**; not a durable gate on later APIs.
3. `contentLocation` enrichable; digest mismatch detectable — substitution detectable, not automatically blocking.
4. Authenticity vs scientific validity — **Partially**; wording AUTHENTICATED weakens the distinction (F-P2-05). Validity fields exist on assessments.
5. Corrections preserve prior disclosures — **Yes** (supersession fields).
6. Retracted claims can remain “current” until propagate — **Yes** (see R5 / F-P2-04).
7. Revisions traceable via distinct digests + `sourceRevision` — **Yes**.
