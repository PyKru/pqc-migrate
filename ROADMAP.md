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

- [ ] Certificate lifecycle integration (non-forced)
- [ ] TLS hybrid assessment against supported stacks
- [ ] Language SDKs (Python, Java, Go, .NET)
- [ ] Orchestrator with canary / rollback

## Phase 5 — Global deployment

- [ ] Kubernetes / Terraform deployment packs
- [ ] Compliance reporting templates (configurable, non-certified-by-default)
- [ ] Independent security assessment
