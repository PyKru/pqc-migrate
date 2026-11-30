# Roadmap

## Phase 1 — Foundation

- [x] Repository architecture and security documentation
- [x] Algorithm registry (ML-KEM / ML-DSA / SLH-DSA evaluation hooks)
- [x] Provider abstraction (Node/noble provider)
- [x] RSA discovery (read-only sample estate + scanners)
- [x] PQC engine (ML-KEM encapsulate/decapsulate, ML-DSA sign/verify)
- [x] Hybrid envelope encryption with RSA compatibility path
- [x] Migration simulate / execute (non-destructive, explicit)
- [x] Enterprise dashboard (no private key exposure)
- [x] `pqc-migrate` CLI skeleton
- [x] Automated unit tests for crypto and discovery

## Phase 2 — Legacy protection

- [x] Broader certificate and TLS configuration inventory
- [x] Encrypted-data assessment across backups and databases
- [x] Configurable risk scoring methodology (weights JSON + HNDL factor)
- [x] Dependency maps and migration sequencing reports

## Phase 3 — Deeper PQC integration

- [x] SLH-DSA evaluation (FIPS 205 SHA2-128s)
- [x] ECDH + ML-KEM hybrid KEM composition (X25519 + ML-KEM-768 via HKDF)
- [x] HSM / cloud KMS provider adapters (simulated, public-material only APIs)
- [x] Cryptographic policy engine with downgrade controls + audit log

## Phase 4 — Enterprise migration

- [x] Certificate lifecycle integration (non-forced planning)
- [x] TLS hybrid assessment against supported stacks (conservative matrix)
- [x] Language SDKs (TypeScript, Python, Go, Java, .NET)
- [x] Orchestrator with canary / rollback

## Phase 5 — Global deployment

- [x] Kubernetes / Terraform / Docker deployment packs
- [x] Compliance reporting templates (configurable, non-certified-by-default)
- [x] Independent security assessment checklist (self-assessment; external audit still recommended)

## Assurance

- [x] Focused negative/edge suite (tamper, authz, downgrade, API 400/403, path escape)

## Definition of Done evidence (§14 gap fill)

- [x] Performance / scalability microbenchmarks (`npm run bench`)
- [x] Certificate + TLS interoperability harness (`certificates interop`)
- [x] Passphrase-sealed keyring at rest + HSM adapter handles
- [x] Migration checkpoint rollback restore (legacy RSA recoverability)
- [x] API compatibility contract (`integrations/api-contract.json`)
- [x] Richer inventory (KMS / JWK / HSM references)
- [x] Hybrid KEM HKDF combiner fixed vectors
- [x] Security evidence pack + automated claim verifier (`npm run evidence`)
- [x] OpenSSL provider adapter (`core/providers/openssl-provider.ts`)
- [x] Hybrid PQ certificate binding interop (pinned ML-DSA over classical X.509)
- [x] Structured independent security review (`docs/evidence/external/REVIEW.md`)
