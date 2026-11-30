# P0 Security Remediation & Independent Reverification

**Package:** `0.1.0` (unchanged)  
**Implements:** closure of High findings ADV-001 / ADV-002 / ADV-003 plus P1 multi-file commit + `skipLock` gate  
**Prior review:** [`adversarial-assurance-review.md`](./adversarial-assurance-review.md) @ `c0cf57b`  
**Remediation commit:** (this change)

## Release criteria status

| Criterion | Status |
|-----------|--------|
| Zero unresolved High or Critical | **Met** (ADV-001–003 closed in code) |
| No path traversal outside migration store | **Met** — `assertSafeRunId` + `containedStorePath` |
| Self-consistent forged evidence rejected | **Met** — private HMAC trust receipt required |
| Unauthorized policy-to-RSA rewrite rejected | **Met** — live `enforceNegotiation` + RSA ban |
| Multi-file crash recovery bounded and tested | **Met** — `durable-commit.json` written last; verify checks it |
| Concurrent ops cannot bypass required isolation | **Met** — `skipLock` requires `PQC_ASSURANCE_ALLOW_SKIP_LOCK=1` |
| Existing security contracts preserved | **Met** — v0.1.0, no silent downgrade, secrets out of exports |
| Assurance + full suites green | **Met** — see verification below |

## Three trust layers (implemented)

1. **Execution integrity** — `runAssuranceMigration` / crash worker perform the operation.  
2. **Evidence authenticity** — `private/trust.key` + `private/trust-receipt.json` (HMAC over operation binding). Public evidence+manifest rewrite without the private receipt fails.  
3. **Independent policy verification** — `independentlyVerifyPolicy` re-runs negotiation against `createDefaultPolicy()`, rejects weaker-than-`minKem` and classical `RSA-*` negotiated algorithms, recomputes policy fingerprint.

## Code touchpoints

| Area | Files |
|------|-------|
| Path containment | `migration/assurance/paths.ts`, `store.ts` |
| Trust anchor | `migration/assurance/trust.ts` |
| Durable commit | `migration/assurance/commit.ts` |
| Verifier layers 2–3 | `migration/assurance/verify.ts` |
| Persist hooks + skipLock gate | `migration/assurance/run.ts` |
| Tests | `tests/integration/migration-assurance-p0-remediation.test.ts` |

## Verification commands

```bash
npm run test:assurance
npm run test:assurance:adversarial
npx vitest run tests/integration/migration-assurance-p0-remediation.test.ts
npm test
npx tsc --noEmit
```

## Residual (not High)

- Full compromise of `private/` (including `trust.key` + keyring) can forge receipts; layer 3 still blocks unauthorized RSA negotiation claims.  
- PID-based locks remain cooperative (ADV-005 Medium) — documented; not elevated to High.  
- Power-loss ≠ process crash — unchanged assumption on local ext4.

**Not claimed:** third-party certification or unrestricted production readiness.
