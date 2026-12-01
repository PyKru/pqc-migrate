# Threat Model — TBEAR

## Protected assets

- Content-addressed evidence bytes and manifests
- Broker audit log integrity (best-effort; not a second root of trust)
- Reviewer sessions and WebAuthn credentials
- Review attestation signing keys
- Signed review attestations and subject digests

## Attacker classes

| Attacker | Capability | Expected outcome |
|---|---|---|
| Malicious application request | Crafted broker IPC | Rejected if MAC/schema invalid |
| Compromised application process | Arbitrary code as cvr-app | Cannot write `/var/lib/cvr-evidence/objects` |
| Same-UID sibling | Process under app UID | Denied by directory ownership |
| Compromised worker | Code as cvr-worker | Cannot write objects (read-only intent) |
| Compromised broker process | Full broker UID | **Can** mutate store — residual TB1-R7 / X10 |
| Compromised broker UID | Same | Residual — no false claim of self-protection |
| Root / kernel / storage | Full control | Out of scope; not claimed |

## Assumptions

- Deployment creates distinct OS users and applies documented permissions.
- Broker token is not readable by untrusted principals (file mode / secret store).
- OIDC issuer is correctly configured in `trustedIssuers`.
- WebAuthn origin/RP ID match deployment.
- Signing key files are not world-readable.

## Residual risks (explicit)

- Node.js lacks SO_PEERCRED; IPC auth is token-based (token theft = IPC access).
- Broker compromise ⇒ evidence compromise.
- Software Ed25519 keys are not HSM-backed.
- WebAuthn happy-path in automated CI uses test-mode credential injection after library-backed option generation; production must use real authenticator responses.
- Case-local artifact ingest without broker still has same-UID residual when `CVR_BROKER_REQUIRE` is unset.
