# Limitations and Residuals

## Status

`PHASE_2_TRUST_BOUNDARY_IMPLEMENTATION_COMPLETE_WITH_LIMITATIONS_READY_FOR_REVIEW`

## Explicit residuals

1. **No SO_PEERCRED in Node 22** — IPC authenticates via shared HMAC token; token theft grants broker API access. Filesystem ownership remains the primary same-UID mutation barrier.
2. **Broker UID compromise** — not protected against itself (TB1-R7 / X10).
3. **Root/kernel/storage compromise** — out of scope; not claimed.
4. **Software signing keys** — not HSM/hardware-backed (`hardwareBacked: false`).
5. **WebAuthn CI path** — test-mode credential injection for policy tests; production requires real authenticator responses through SimpleWebAuthn verify APIs.
6. **Optional broker** — sync `ingestResearchArtifact` still writes case-local artifacts unless `CVR_BROKER_REQUIRE=1` forces the async broker path.
7. **Partial X3/X8/X11/X12** — concurrent mutation during streaming, full IdP key-rotation session matrix, multi-process restart choreography, and full chain demo script are documented for independent review expansion.
8. **Windows OS isolation** — not implemented.
9. **No third-party / FIPS claims.**
10. **Legacy `CLAIMED_UNAUTHENTICATED` remains** for non-authenticated completions; not upgraded.

## What this closes relative to `d1dd00b`

| Prior residual | Disposition |
|---|---|
| M3 same-UID TOCTOU | Addressed within OS boundary when broker store owned by `cvr-evidence` |
| M4 unauthenticated review | Authenticated path available (OIDC+WebAuthn+attestation); legacy path preserved |

## Phase 3

**Unauthorized.** No organizational asset matching, exposure, risk scoring, response planning, or migration execution.
