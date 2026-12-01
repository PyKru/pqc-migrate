# OIDC Integration

## Library

`jose` v5 — JWT verify, JWK sets. No hand-rolled signature verification.

## Configuration shape

```yaml
identity:
  enabled: true
  provider_mode: oidc
  issuer: https://identity.example.com
  client_id: cvr-review
  redirect_uri: https://cvr.example.com/auth/callback
  scopes: [openid, profile, email]
  require_verified_email: true
  trusted_issuers: [https://identity.example.com]
  session:
    max_age_seconds: 3600
    idle_timeout_seconds: 900
```

Secrets (client secret, if confidential client) via environment/secret store — never committed.

## Validations enforced

| Check | Implementation |
|---|---|
| Authorization Code + PKCE S256 | `createPkcePair` / `verifyPkce` |
| Exact redirect URI | `assertRedirectUri` |
| state | pending map; one-time consume |
| nonce | must match ID token |
| issuer / audience | `jwtVerify` + `trustedIssuers` |
| signature / alg≠none | jose |
| exp / iat | jose + clock skew |
| azp | compared to client_id when present |
| JWKS host | must match issuer hostname |
| Malicious discovery | refused (host mismatch) |

## Identity key

`issuer + subject` (`identityKey`). Email is never the primary key; colliding emails across subjects do not merge.

## Session / assurance

OIDC success → `OIDC_AUTHENTICATED` only. Never labeled `WEBAUTHN_VERIFIED` without WebAuthn step.

## IdP outage

Verification fails closed. No silent trust of unavailable JWKS/provider state.

## Test IdP

`cvr/identity/test-idp.ts` — local RS256 issuer for adversarial tests (not production).
