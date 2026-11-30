# Implementation evidence register (v0.1.0)

| ID | Claim | How to reproduce | Artifact |
|----|-------|------------------|----------|
| EV-BASE-123 | Unit/integration suite green (123 tests) | `npm test` | CI / local log |
| EV-GATES | Four progressive gates green | `npm run test:gates` | `gates/*/GATE.md` |
| EV-E2E | Full lifecycle on synthetic estate | `npm test -- tests/integration/e2e-lifecycle.test.ts` | `examples/e2e-estate` |
| EV-PQC-SELF | ML-KEM/ML-DSA self-tests | `npm run pqc -- selftest` | stdout JSON |
| EV-PQC-KAT | Official-style KATs + combiner | `npm run pqc -- kats` | stdout JSON |
| EV-PKCS11 | SoftHSM RSA sign/verify | `npm test -- tests/integration/pkcs11-softhsm.test.ts` | SoftHSM token |
| EV-BENCH | Microbenchmarks | `npm run bench` | `docs/evidence/performance-latest.json` |
| EV-CLAIMS | Claim verifier | `npm run evidence` | `docs/evidence/claims-latest.json` |
| EV-LIMIT | Limitations snapshot | `npm run limitations:status` | `docs/evidence/limitations-status.json` |

Version field in all claims: **0.1.0**.
