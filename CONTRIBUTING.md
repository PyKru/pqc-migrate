# Contributing

Thank you for helping build **PQC Migrate** — an open-source **infrastructure visibility and migration-planning layer** for a safe transition toward standardized post-quantum cryptography (not an RSA drop-in replacement).

## Before you code

1. Read [`SKILL.md`](./SKILL.md) (agent/contributor instructions).
2. Follow [`docs/design/architecture.md`](./docs/design/architecture.md) as the technical blueprint.
3. Follow [`CONTRACTS.md`](./CONTRACTS.md) for wire schemas, scoring, discovery rules, orchestrator, RBAC, and HTTP — do not invent alternatives.
4. For security-impacting changes, read [`docs/design/threat-model.md`](./docs/design/threat-model.md).
5. Check [`docs/design/roadmap.md`](./docs/design/roadmap.md) for milestone acceptance criteria.
6. Follow [`docs/design/DEVELOPMENT.md`](./docs/design/DEVELOPMENT.md).
7. Prefer changes through `engines/*` facades when adding agent-facing APIs.

## Rules

1. Inspect existing modules before changing them; preserve working behavior.
2. Never invent proprietary cryptographic algorithms or “roll your own” primitives.
3. Prefer NIST-standardized algorithms and independently vetted implementations.
4. Write tests alongside implementation (unit + interoperability where relevant).
5. Document security assumptions and compatibility limitations.
6. Never introduce hardcoded secrets or expose private keys.
7. Never use insecure cryptographic fallbacks or silent downgrades.
8. Do not claim security certification without independent validation.
9. Keep modules independently testable.
10. Prefer a working, tested slice over many incomplete stubs.
11. Maintain API contracts (`integrations/api-contract.json`).
12. Do not claim functionality is implemented unless it actually works.

## Development

```bash
npm install
npm run test
npm run pqc -- report --path ./examples/sample-estate --format html --out /tmp/pqc.html
npm run dev
```

## Pull requests

- Include acceptance criteria and test evidence.
- Call out any change that affects RSA compatibility or certificate handling.
- Destructive migration paths must remain opt-in and authorization-gated.
