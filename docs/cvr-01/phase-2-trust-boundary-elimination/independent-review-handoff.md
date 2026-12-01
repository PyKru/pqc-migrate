# Independent Review Handoff — TBEAR

## Freeze

| Field | Value |
|---|---|
| Baseline (medium hardening) | `6f10bcd` |
| Prior independent review | `d1dd00b` |
| Implementation feature commit | `6d236ce` |
| Review tip | Use `git rev-parse main` after pull; series starts at `6d236ce` |
| Package | `0.1.0` |
| Implementation status | `PHASE_2_TRUST_BOUNDARY_IMPLEMENTATION_COMPLETE_WITH_LIMITATIONS_READY_FOR_REVIEW` |

**Do not** issue an independent verdict as the implementer. Same-lineage review must disclose COI and is not third-party assurance.

## Reproduction

```bash
# OS identities (Linux)
getent passwd cvr-evidence cvr-worker
ls -la /var/lib/cvr-evidence

# TBEAR suite
npx vitest run tests/unit/cvr/phase2-trust-boundary-elimination.test.ts

# Historical Phase 2 regression
npx vitest run tests/unit/cvr/phase2-

# Broker (optional local)
CVR_BROKER_TOKEN=test-broker-token-32chars-minimum! \
  CVR_EVIDENCE_ROOT=/tmp/cvr-evidence-dev \
  CVR_EVIDENCE_SOCK=/tmp/cvr-evidence-dev/run/broker.sock \
  npx tsx scripts/cvr-evidence-broker.ts
```

## Reviewer attack list (required)

1. Compromise application process — attempt evidence mutation and forged approval.
2. Modify evidence from application UID.
3. Bypass broker (direct FS, forged IPC).
4. Replace evidence between verify and consume.
5. Forge OIDC identity (issuer/aud/nonce/state/sig).
6. Forge WebAuthn (challenge/origin/revoked).
7. Escalate reviewer authorization.
8. Forge review completion (`COMPLETED` without attestation).
9. Replay attestation across case/review/version.
10. Validate attestation after source retraction.
11. Exploit key rotation/revocation gaps.
12. Cross case/claim/assessment boundaries.

## Inputs for reviewer

- Historical packs under `docs/cvr-01/phase-2-*`
- This pack (`docs/cvr-01/phase-2-trust-boundary-elimination/`)
- Code: `cvr/evidence-broker/`, `cvr/identity/`
- Test IdP: `cvr/identity/test-idp.ts`
- Attestation vectors: produced by suite (Ed25519)
- Expected independent verdict vocabulary only (implementer does not select one)

## Expected outcomes (implementer claims)

- App UID cannot write protected objects when store owned by `cvr-evidence`.
- Broker rejects bad MAC / malformed frames.
- Snapshots return exact committed bytes.
- OIDC validations fail closed on I1–I9 style attacks.
- Unauthorized / admin-only roles cannot approve.
- Signed attestations bind subject; replay and staleness detected.
- Legacy claimed reviews remain claimed.
- Residuals in `limitations.md` remain explicit.
