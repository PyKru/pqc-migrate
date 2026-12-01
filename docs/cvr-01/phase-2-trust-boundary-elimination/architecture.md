# Architecture — Trust Boundary Elimination

## Target data flow

```text
Untrusted input
    → Application (cvr-app / ubuntu)
    → authenticated IPC (UDS + HMAC token)
    → Evidence Storage Broker (cvr-evidence)
    → Protected content-addressed store
    → Verified immutable snapshot
    → Isolated processing / CVR Phase 2 pipeline
    → OIDC + WebAuthn reviewer authentication
    → Reviewer authorization
    → Signed review attestation (Ed25519)
    → Attestation verification
```

## Trust boundaries

| Boundary | Enforcement |
|---|---|
| App ↔ Evidence store | OS ownership (`cvr-evidence`), mode `0700` objects; app has no direct write |
| App ↔ Broker | Unix domain socket + HMAC request MAC; no generic filesystem API |
| Worker ↔ Evidence | Read-only (no write to objects) |
| Identity ↔ Approval | OIDC identity ≠ role; WebAuthn ≠ authorization; signature ≠ currency |
| Legacy ↔ Authenticated | `CLAIMED_UNAUTHENTICATED` never auto-upgraded |

## Components

| Component | Path | Identity |
|---|---|---|
| Application | CVR service / ingest | `ubuntu` (cvr-app) |
| Evidence broker | `cvr/evidence-broker/` | `cvr-evidence` (uid 996) |
| Processing worker | future isolated consumer | `cvr-worker` (uid 995) |
| Identity RP | `cvr/identity/oidc.ts` | app process; no IdP private keys |
| WebAuthn | `cvr/identity/webauthn.ts` | app process; credential pubkeys only |
| Attestation signing | `cvr/identity/keys.ts` | software key store (mode 0600); not HSM |

## Architecture decisions (required)

1. **Evidence store owner:** `cvr-evidence` OS user; `/var/lib/cvr-evidence`.
2. **Broker identity:** same `cvr-evidence` user.
3. **App→broker auth:** HMAC-SHA256 over `timestamp\nbody` with deployment token; socket mode `0660`. Node 22 lacks `getPeerCredential`; SO_PEERCRED is a documented residual for native hardening.
4. **Worker verified bytes:** `openVerifiedSnapshot` returns inline verified bytes (≤ max) or read-only snapshot path under broker root.
5. **Snapshot immutability:** content-addressed SHA-256 objects; no overwrite; atomic temp+rename; mode `0400`.
6. **Broker op auth:** token MAC + schema validation + opaque IDs only.
7. **OIDC library:** `jose` v5.
8. **Issuer trust:** explicit `trustedIssuers`; JWKS host must match issuer host.
9. **JWKS refresh:** `createRemoteJWKSet` / static JWKS for tests; unknown kid fails closed.
10. **WebAuthn:** `@simplewebauthn/server` v13.
11. **Role provisioning:** `ReviewerAuthorizationService.provisionRoles` (server-side only).
12. **Qualification:** administratively asserted records with validity window — not certification.
13. **Signature:** Ed25519 via `@noble/curves` (established library).
14. **Signing keys:** software files under mode `0600`; `hardwareBacked: false`.
15. **Rotation/revocation:** `rotate()` + `revoke()` wipe private material; verification returns `REVOKED_SIGNING_KEY` vs `VALID_AT_SIGNING_TIME`.
16. **Historical attestations:** mathematical verify still possible after revoke when key public material retained; current status is explicit.
17. **IdP unavailable:** no silent success — validation fails closed.
18. **Reviewer disabled mid-review:** authorization and session checks refuse approval; prior signatures may verify historically.
19. **Retraction:** integrity-gate marks review `STALE` / not current.
20. **Platform:** Linux tested for OS UID split; macOS/Windows residuals in `platform-limitations.md`.
