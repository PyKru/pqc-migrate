# Roadmap

## Phase 1 — Foundation (current)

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

- [ ] Broader certificate and TLS configuration inventory
- [ ] Encrypted-data assessment across backups and databases
- [ ] Configurable risk scoring methodology
- [ ] Dependency maps and migration sequencing reports

## Phase 3 — Deeper PQC integration

- [ ] SLH-DSA production path evaluation
- [ ] ECDH + ML-KEM hybrid KEM composition per IETF drafts
- [ ] HSM / cloud KMS provider adapters
- [ ] Cryptographic policy engine with downgrade controls

## Phase 4 — Enterprise migration

- [ ] Certificate lifecycle integration (non-forced)
- [ ] TLS hybrid assessment against supported stacks
- [ ] Language SDKs (Python, Java, Go, .NET)
- [ ] Orchestrator with canary / rollback

## Phase 5 — Global deployment

- [ ] Kubernetes / Terraform deployment packs
- [ ] Compliance reporting templates (configurable, non-certified-by-default)
- [ ] Independent security assessment
