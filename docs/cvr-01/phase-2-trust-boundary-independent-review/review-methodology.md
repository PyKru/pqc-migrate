# Review Methodology

## Scope

Adversarial reverification of CVR-01 Phase 2 Trust Boundary Elimination and Authenticated Review (`6d236ce` / `f1ce540`).

In scope: TB-1…TB-8 properties claimed by the implementation pack, broker TCB, OIDC→attestation chain, historical regression.

Out of scope: Phase 3, production IdP deployment, HSM procurement, Windows named-pipe model, third-party certification.

## Method

1. **Freeze check** — confirm `6d236ce` and `f1ce540` ancestry; no dirty TBEAR production paths.
2. **Pre-fix residual audit** — verify claimed residuals remain documented (not hidden by PASS language).
3. **Post-fix probes** — independent script `scripts/cvr-phase2-tbear-independent-review-probes.ts` exercising:
   - Broker IPC auth/bypass
   - Snapshot immutability after staging mutation
   - Linux OS UID write denial (app/worker) and broker UID write (TCB residual)
   - OIDC issuer/JWKS/email-identity separation
   - Authz SoD and role-escalation resistance
   - Signed attestation forge/replay/stale/retraction/key-revocation
   - Local ingest bypass residual and SOCK+REQUIRE gate
4. **Historical regression** — full `tests/unit/cvr/phase2-` suite.
5. **Finding classification** — Critical / High / Medium / Low / Informational; accepted residuals called out explicitly.

## Rules

- Review-only: no opportunistic TBEAR production fixes during this review.
- Do not treat unit-test green as sufficient for TCB claims.
- Do not issue third-party assurance.
- Do not authorize Phase 3.
