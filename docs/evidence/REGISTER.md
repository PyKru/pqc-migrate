# Implementation evidence register (v0.1.0)

| ID | Claim | How to reproduce | Artifact |
|----|-------|------------------|----------|
| EV-BASE-130 | Unit/integration suite green (162 tests) | `npm test` | CI / local log |
| EV-GATES | Four progressive gates green | `npm run test:gates` | `gates/*/GATE.md` |
| EV-E2E | Full lifecycle on synthetic estate | `npm test -- tests/integration/e2e-lifecycle.test.ts` | `examples/e2e-estate` |
| EV-PQC-SELF | ML-KEM/ML-DSA self-tests | `npm run pqc -- selftest` | stdout JSON |
| EV-PQC-KAT | Official-style KATs + combiner | `npm run pqc -- kats` | stdout JSON |
| EV-PKCS11 | SoftHSM RSA sign/verify | `npm test -- tests/integration/pkcs11-softhsm.test.ts` | SoftHSM token |
| EV-BENCH | Microbenchmarks | `npm run bench` | `docs/evidence/performance-latest.json` |
| EV-CLAIMS | Claim verifier | `npm run evidence` | `docs/evidence/claims-latest.json` |
| EV-LIMIT | Limitations snapshot | `npm run limitations:status` | `docs/evidence/limitations-status.json` |
| EV-INSTALL | Clean install smoke | `npm run install:smoke` | stdout JSON |
| EV-DEPLOY | Docker/K8s structural validation | `npm run deploy:validate` | `deployment/**` |
| EV-PILOT | Enterprise pilot validation | `npm run pilot:validate` | `examples/pilot-estate` |
| EV-ESTATE | Realistic enterprise estate assessment (elevated posture demo) | `npm run estate:assess -- --posture elevated` | `examples/enterprise-estate` · `docs/evidence/enterprise-estate-latest.json` |
| EV-ACCEPT | Enterprise pilot acceptance report + baseline/elevated snapshot | `npm run pilot:acceptance-snapshot -- --posture elevated` | `docs/pilot/enterprise-pilot-acceptance.md` · `docs/evidence/pilot-acceptance-snapshot.json` |
| EV-CLOUD-MOCK | Account-less cloud KMS mock track (not live; not 0.2.0-cloud) | `npm run cloud-kms:mock-evidence` | `docs/evidence/cloud-kms-mock-latest.json` · `core/providers/cloud-kms-adapter.ts` |
| EV-DESIGN | Design-partner invite ready (one org) | Human handoff | `docs/pilot/design-partner-invite.md` |

Version field in all claims: **0.1.0**.
