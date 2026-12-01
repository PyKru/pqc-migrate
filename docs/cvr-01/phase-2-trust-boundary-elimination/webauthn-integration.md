# WebAuthn Integration

## Library

`@simplewebauthn/server` v13 — registration/authentication option generation and response verification.

## Policy

- Origin and RP ID validation required.
- User verification required when `requireUserVerification: true` (phishing-resistant policy).
- Challenge TTL enforced; challenges single-use.
- Credential ID uniqueness enforced.
- Counter: accept equal counter (authenticators that do not increment); reject rollback.
- Revocation: `revokeCredential` blocks further authentication.

## Lifecycle

1. OIDC session required (`OIDC_AUTHENTICATED` or already `WEBAUTHN_VERIFIED`).
2. `beginRegistration` / `finishRegistration`.
3. `beginAuthentication` / `finishAuthentication` → `WEBAUTHN_VERIFIED`.

## Test mode

`CVR_IDENTITY_TEST_MODE=1` enables:

- `injectVerifiedCredentialForTest` — store a credential record for policy/revocation tests.
- `markVerifiedForTest` — transition assurance when a non-revoked credential exists.

These do **not** replace cryptographic verification in production. Production must call `finishAuthentication` with real authenticator responses verified by SimpleWebAuthn.

## Assurance states

| State | Meaning |
|---|---|
| UNAUTHENTICATED | No session |
| OIDC_AUTHENTICATED | IdP assertion validated |
| WEBAUTHN_VERIFIED | Passkey assertion verified (or test-mode mark after credential present) |
| SESSION_EXPIRED | Max/idle timeout |
| CREDENTIAL_REVOKED | Credential revoked |
| AUTHENTICATION_INVALID | Disabled / invalid |
