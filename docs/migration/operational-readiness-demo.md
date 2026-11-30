# Operational PQC migration readiness demonstration

**Package:** `0.1.0`  
**Command:** `npm run demo:migration-readiness`  
**Estate:** `examples/migration-demo-app` (synthetic consuming application)

![RSA/ECDH application → PQC migration](../media/rsa-ecdh-pqc-migration-architecture.png)

## Goal

Prove that an existing application can adopt PQC **without breaking classical compatibility** and **without silent security downgrades**.

## Architecture (diagram layers)

| Layer | What the demo exercises |
|-------|-------------------------|
| Legacy application | Inventory of RSA / ECDSA / ECDH dependencies in `examples/migration-demo-app` |
| PQC migration layer | Algorithm inventory, policy enforcement, noble provider selection |
| Classical \| Post-quantum | `rsa-legacy`, `hybrid-dual`, `pq-primary`, `pq-only` with ML-KEM / ML-DSA |
| Migration evidence | Compatibility, policy audit, rollback checkpoints, operation evidence |

## Five readiness areas

1. **Migration inventory** — discover RSA/ECDSA/ECDH surfaces; assess priority  
2. **Hybrid transition** — classical-only, hybrid, and PQ-only; refuse silent downgrade  
3. **Key lifecycle** — generate, rotate/rewrap, authorize retirement, backup/recover  
4. **Protocol interoperability** — application envelopes, dual-sign, hybrid KEM session  
5. **Failure recovery** — malformed envelopes, optional-provider outage, downgrade attempts, rollback  

## Reproduce

```bash
npm ci
npm run demo:migration-readiness
# optional:
npm run demo:migration-readiness -- --estate examples/migration-demo-app --out docs/evidence/migration-readiness
npm run test:gates
npx vitest run tests/integration/migration-readiness-demo.test.ts
```

Evidence written to:

- `docs/evidence/migration-readiness/migration-readiness-report.json`
- `docs/evidence/migration-readiness/migration-readiness-report.md`
- `docs/evidence/migration-readiness/inventory-snapshot.json`

## Independent verification

Benchmarking reproduction (treat demo output as a claim until reproduced):  
[`operational-readiness-verification.md`](./operational-readiness-verification.md)

## Assurance boundary

> This package provides locally reproducible cryptographic interoperability and execution evidence. It is not third-party certification, independent organizational attestation, or proof of FIPS 140-3 validation.
