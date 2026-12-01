# Key Management

## Algorithm

Ed25519 via `@noble/curves` — established library; not custom cryptography.

## Storage

`ReviewSigningKeyStore`:

- Optional directory with mode `0700`; key file mode `0600`.
- Records include `hardwareBacked: false` — **software-protected only**.
- Private keys never logged; wiped on revoke.

## Rotation

1. `rotate()` / `generateKey()` creates new active key.
2. Prior public keys retained for historical verification.
3. `revoke(keyId)` removes private material and marks revoked.

## Verification after rotation

- Unrevoked historical key → `VALID_CURRENT` (if subject current).
- Revoked key → `REVOKED_SIGNING_KEY` under current-key policy; optional `VALID_AT_SIGNING_TIME` semantics when evaluating historical-only.

## OIDC JWKS

Provider keys refreshed via jose `createRemoteJWKSet` or replaced static JWKS in tests. Unknown kid / removed key → verification failure.

## What is not claimed

- HSM / TPM / hardware attestation
- FIPS validation
- Third-party key custody certification
