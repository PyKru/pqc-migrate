# TBEAR Independent Review Probe Results

- HEAD: `f1ce540`
- Feature: `6d236ce` · Docs freeze: `f1ce540`
- Total: 43 · Passed: 43 · Failed: 0
- COI: same-lineage (not third-party)
- Phase 3: NOT AUTHORIZED

| ID | Phase | Track | Pass | Severity if fail | Title |
|---|---|---|---|---|---|
| META-01 | pre | META | PASS | Critical | Feature commit 6d236ce is ancestor of HEAD |
| META-02 | pre | META | PASS | High | Docs freeze f1ce540 is ancestor of HEAD (or is HEAD) |
| META-03 | pre | META | PASS | High | No dirty production TBEAR paths in working tree |
| META-04 | pre | META | PASS | Medium | Package version remains 0.1.0 |
| PRE-01 | pre | PRE | PASS | High | SO_PEERCRED residual explicitly documented |
| PRE-02 | pre | PRE | PASS | High | Broker UID compromise residual documented |
| PRE-03 | pre | PRE | PASS | Medium | Optional broker / local ingest residual documented |
| PRE-04 | pre | PRE | PASS | Medium | WebAuthn test-mode residual documented |
| PRE-05 | pre | PRE | PASS | Critical | Prior Medium verdict not rewritten in TBEAR pack |
| HIST-01 | pre | HIST | PASS | Critical | Historical Medium independent verdict file unchanged in content claim |
| BROKER-01 | post | BROKER | PASS | Critical | Unauthenticated IPC frame rejected (no MAC) |
| BROKER-02 | post | BROKER | PASS | Critical | Forged broker token rejected |
| BROKER-03 | post | SNAP | PASS | Critical | Verified snapshot equals committed bytes after staging mutation |
| BROKER-04 | post | BROKER | PASS | High | BrokerOp union has no generic writeFile/readFile/deleteFile |
| BROKER-05 | post | BROKER | PASS | High | Invalid stagingId / path escape on commit denied |
| BROKER-06 | post | SNAP | PASS | High | Digest mismatch fails closed |
| BROKER-07 | post | BROKER | PASS | High | Uncommitted staging is not treated as committed evidence |
| OS-01 | post | OS | PASS | Critical | Application UID cannot write protected objects dir |
| OS-02 | post | OS | PASS | Critical | cvr-worker cannot write protected objects |
| OS-03 | post | OS | PASS | Informational | cvr-evidence can write objects (TCB owner) — residual disclosed |
| OIDC-01 | post | OIDC | PASS | Critical | Valid ID token → stable issuer+subject identity |
| OIDC-02 | post | OIDC | PASS | Critical | Invalid issuer rejected |
| OIDC-03 | post | OIDC | PASS | High | Malicious JWKS host refused at config |
| OIDC-04 | post | OIDC | PASS | High | Email collision does not merge issuer+subject identities |
| OIDC-05 | post | OIDC | PASS | High | OIDC session is OIDC_AUTHENTICATED not WEBAUTHN_VERIFIED |
| WA-01 | post | WA | PASS | Critical | WebAuthn step elevates to WEBAUTHN_VERIFIED |
| AUTHZ-01 | post | AUTHZ | PASS | Critical | Authenticated session without provisioned roles cannot approve |
| AUTHZ-02 | post | AUTHZ | PASS | High | REVIEW_ADMIN alone cannot approve (SoD) |
| AUTHZ-03 | post | AUTHZ | PASS | Critical | Browser/session role list cannot escalate server grants |
| ATT-01 | post | ATT | PASS | High | Legacy COMPLETED remains CLAIMED_UNAUTHENTICATED (not upgraded) |
| CHAIN-01 | post | CHAIN | PASS | Critical | Full auth path yields AUTHENTICATED_HUMAN + VALID_CURRENT |
| ATT-02 | post | ATT | PASS | Critical | Forged AUTHENTICATED_HUMAN without signedAttestation refused |
| ATT-03 | post | ATT | PASS | Critical | Cross-case attestation replay rejected |
| ATT-04 | post | ATT | PASS | High | Stale assessment version → STALE_SUBJECT |
| ATT-05 | post | ATT | PASS | High | Source retraction invalidates review currency |
| ATT-06 | post | ATT | PASS | High | Signing-key revocation → REVOKED_SIGNING_KEY under current policy |
| WA-02 | post | WA | PASS | High | Revoked WebAuthn credential cannot re-verify |
| BYPASS-01 | post | BYPASS | PASS | Medium | Without CVR_BROKER_REQUIRE, local artifact path remains app-mutable (accepted residual) |
| BYPASS-02 | post | BYPASS | PASS | Medium | FINDING: CVR_BROKER_REQUIRE=1 alone does not block sync ingest (needs SOCK too) |
| BYPASS-03 | post | BYPASS | PASS | High | SOCK + CVR_BROKER_REQUIRE=1 blocks sync local ingest |
| HIST-02 | post | HIST | PASS | Critical | Full Phase 2 unit regression still green |
| LIM-01 | post | LIM | PASS | Medium | hardwareBacked signing keys are false (no HSM claim) |
| LIM-02 | post | LIM | PASS | Informational | No getPeerCredential in broker server (token residual real) |
