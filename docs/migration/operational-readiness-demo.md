# Operational PQC migration readiness demonstration

**Package:** `0.1.0`  
**Command:** `npm run demo:migration-readiness`  
**Estate:** `examples/migration-demo-app` (synthetic consuming application)  
**Assurance bind:** `MIG-ASSURE-READINESS-BIND` — local-first single-op evidence under `migration/assurance`

![RSA/ECDH application → PQC migration](../media/rsa-ecdh-pqc-migration-architecture.png)

## Goal

Prove that an existing application can adopt PQC **without breaking classical compatibility** and **without silent security downgrades**, and that the readiness path emits **independently verifiable operation-bound assurance evidence**.

## Architecture (diagram layers)

| Layer | What the demo exercises |
|-------|-------------------------|
| Legacy application | Inventory of RSA / ECDSA / ECDH dependencies in `examples/migration-demo-app` |
| PQC migration layer | Algorithm inventory, policy enforcement, noble provider selection |
| Classical \| Post-quantum | `rsa-legacy`, `hybrid-dual`, `pq-primary`, `pq-only` with ML-KEM / ML-DSA |
| Migration evidence | Compatibility, policy audit, rollback checkpoints, in-memory operation evidence, **plus durable `migration/assurance` store** |

## Five readiness areas

1. **Migration inventory** — discover RSA/ECDSA/ECDH surfaces; assess priority  
2. **Hybrid transition** — classical-only, hybrid, and PQ-only; refuse silent downgrade  
3. **Key lifecycle** — generate, rotate/rewrap, authorize retirement, backup/recover  
4. **Protocol interoperability** — application envelopes, dual-sign, hybrid KEM session  
5. **Failure recovery** — malformed envelopes, optional-provider outage, downgrade attempts, rollback, **assurance bind + fail-closed pin/negotiation checks**  

## Reproduce

```bash
npm ci
npm run demo:migration-readiness
# optional:
npm run demo:migration-readiness -- --estate examples/migration-demo-app --out docs/evidence/migration-readiness
npm run test:gates
npx vitest run tests/integration/migration-readiness-demo.test.ts
npx vitest run tests/integration/migration-readiness-assurance-bind.test.ts
npm run test:assurance
```

Evidence written to:

- `docs/evidence/migration-readiness/migration-readiness-report.json`
- `docs/evidence/migration-readiness/migration-readiness-report.md`
- `docs/evidence/migration-readiness/inventory-snapshot.json`
- `docs/evidence/migration-readiness/assurance/<runId>/` — durable assurance store (`evidence.json`, `manifest.json`, `checkpoint.json`, `private/`; **gitignored** — do not commit private keyrings)

The report’s `assuranceBinding` field records `operationId`, `evidenceContentSha256`, `policyFingerprint`, and `verifyOutcome` from `verifyAssuranceStore`.

## What this bind is / is not

| Is | Is not |
|----|--------|
| Local-first **single-operation** durable evidence under the demo outDir | Fleet / multi-tenant orchestration |
| Independently verifiable via existing `verifyAssuranceStore` APIs | Third-party certification / FIPS 140-3 |
| Fail-closed on wrong content pin, wrong operationId, weaker negotiation | Auto production cert/key replace |
| Honest limitation that ASSURE-P01-IR closed **PASS_WITH_LIMITATIONS** only (IR-P01-01 + store-local HMAC / process-crash bounds) — bind stays local-first single-op | An unqualified claim that P0.1 is production-ready, host-compromise-resistant, or Bench v4 complete |

## Independent verification

Benchmarking reproduction (treat demo output as a claim until reproduced):  
[`operational-readiness-verification.md`](./operational-readiness-verification.md)

## Assurance boundary

> This package provides locally reproducible cryptographic interoperability and execution evidence. It is not third-party certification, independent organizational attestation, or proof of FIPS 140-3 validation.
