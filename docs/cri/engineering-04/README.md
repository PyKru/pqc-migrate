# CRI-ENGINEERING-04 — High-Severity Trust Remediation

| Field | Value |
|---|---|
| Assignment | `CRI-ENGINEERING-04` |
| Parent | `CRI-ENGINEERING-01` |
| Review baseline | CRI-ENGINEERING-03 — `REMEDIATION_REQUIRED` |
| Status | **`CRI_TRUST_REMEDIATION_IMPLEMENTED_PENDING_INDEPENDENT_REVERIFICATION`** |
| Scope | Shared CRI research model only — no CRI-00 / Phase 3 / historical verdict edits |

## Findings remediated

### F-H1 — Integrity verify invalidates ACTIVE dependents

- `verifySourceIntegrity` now calls `handleIntegrityFailure` on missing artifact or digest mismatch.
- Dependent ACTIVE applicability → `INVALIDATED` with reason; historical verdict/timestamps preserved.
- Unrelated conclusions unaffected.
- Successful verify after failure does **not** auto-clear `integrityFailed`; `acceptVerifiedReplacementArtifact` returns trust to `QUARANTINED` only.
- Reassessment allocates a **new** applicability record; does not revive INVALIDATED history.
- Explicit `elevateSourceTrust` required before trusted conclusions.

### F-H2 — Quarantined / SOURCE_ASSERTION cannot produce `APPLICABLE`

- `assessApplicableEligibility` gates `APPLICABLE` on:
  - source + supporting evidence trust ∈ `{INTEGRITY_VERIFIED, REVIEW_ATTESTED}`
  - when practical exploitability is claimed: `INDEPENDENTLY_VERIFIED_FACT` / non-`SOURCE_ASSERTION` `INDEPENDENTLY_SUPPORTED`
- Quarantined practical claims → `INSUFFICIENT_EVIDENCE` (claim still recorded).
- `assessAttack` refuses independent practical marks under non-eligible trust (downgrades to `SOURCE_ASSERTION` / `ASSERTED_UNVERIFIED`).
- Eligible elevated path can still yield `APPLICABLE`.

## Tests

```bash
npm run test:cri          # 28 passed (includes trust-remediation suite)
npm run test:cvr:phase2   # 110 passed
```

Original ENG-03 High reproductions **P7a** and **P12** no longer fail after remediation.

## Not claimed

- Independent reverification / unrestricted PASS
- Enterprise readiness
- Mathematical verification of CIRG/Anthropic results
- Automatic production vulnerability declarations

## Stop

Await independent reverification. Do not expand into CRI-03…05.
