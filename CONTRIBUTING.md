# Contributing

Thank you for helping build a practical post-quantum **migration** framework.

## Rules

1. Inspect existing modules before changing them; preserve working behavior.
2. Never invent proprietary cryptographic algorithms or “roll your own” primitives.
3. Prefer NIST-standardized algorithms and independently vetted implementations.
4. Write tests alongside implementation (unit + interoperability where relevant).
5. Document security assumptions and compatibility limitations.
6. Never introduce hardcoded secrets.
7. Never use insecure cryptographic fallbacks or silent downgrades.
8. Do not claim security properties that have not been demonstrated.
9. Keep modules independently testable.
10. Prefer a working, tested slice over many incomplete stubs.

## Development

```bash
npm install
npm run test
npm run dev
```

CLI (local):

```bash
npm run pqc -- discover --path ./examples/sample-estate
```

## Pull requests

- Include acceptance criteria and test evidence.
- Call out any change that affects RSA compatibility or certificate handling.
- Destructive migration paths must remain opt-in and authorization-gated.
