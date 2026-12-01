# OIDC → Attestation Chain Review

## Chain under test

```text
OIDC validate (jose)
  → OIDC_AUTHENTICATED session
  → WebAuthn assurance elevation
  → WEBAUTHN_VERIFIED
  → server-side authorization + case grant
  → canonical subject + Ed25519 attestation
  → integrity-gate / currency + verify() results
```

## Results

| Link | Probe | Result |
|---|---|---|
| Valid token → issuer+subject | OIDC-01 | Pass |
| Bad issuer | OIDC-02 | Pass |
| Malicious JWKS host | OIDC-03 | Pass |
| Email ≠ identity key | OIDC-04 | Pass |
| OIDC ≠ WebAuthn label | OIDC-05 | Pass |
| WebAuthn elevation | WA-01 | Pass |
| Revoked credential | WA-02 | Pass |
| No roles ⇒ deny | AUTHZ-01 | Pass |
| Admin-only SoD | AUTHZ-02 | Pass |
| Session role escalation | AUTHZ-03 | Pass |
| Legacy claimed not upgraded | ATT-01 | Pass |
| Full AUTHENTICATED_HUMAN + VALID_CURRENT | CHAIN-01 | Pass |
| Forged AUTHENTICATED without attestation | ATT-02 | Pass |
| Cross-case replay | ATT-03 | Pass |
| Stale assessment | ATT-04 | Pass |
| Retraction ⇒ not current | ATT-05 | Pass |
| Signing-key revoke | ATT-06 | Pass |

## Judgment

The authenticated review path establishes a locally reproducible chain from IdP assertion (test IdP) through WebAuthn assurance state, authorization, subject binding, and signature verification.

**Caveats (accepted):**

- WebAuthn cryptographic finish path in CI uses `CVR_IDENTITY_TEST_MODE` credential injection after library-backed option APIs — not a substitute for production authenticator responses (Medium residual).
- Signing keys are software-protected (`hardwareBacked: false`).
- Same-lineage COI: this chain verification is not third-party certification.
