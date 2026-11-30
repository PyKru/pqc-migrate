# Roadmap — PQC Migrate

Engineering contract: [`ARCHITECTURE.md`](./ARCHITECTURE.md)

## Milestone 0.1.0 — Foundation Release (current)

See [`docs/MILESTONE-0.1.0.md`](./docs/MILESTONE-0.1.0.md).

- [x] Project identity: migration platform (not a crypto library)
- [x] `ARCHITECTURE.md` + seven engine facades
- [x] Discovery & assessment first product (JSON/YAML/HTML/CSV)
- [x] PQC readiness maturity model (Levels 0–5)
- [x] Provider abstraction (noble, OpenSSL, HSM/KMS)
- [x] ML-KEM / ML-DSA / SLH-DSA eval
- [x] Risk scoring + migration recommendations
- [x] Non-destructive defaults + authz gates
- [x] Automated tests + CI + security evidence pack

## Skill phases (aligned)

### Phase 1 — Foundation
- [x] Repository architecture, threat model, providers, registry, CI, security docs

### Phase 2 — Discovery MVP
- [x] RSA / certs / TLS / SSH / inventory / JSON+HTML reporting

### Phase 3 — Risk Assessment
- [x] Scoring, dependency maps, sensitivity/HNDL, recommendations, maturity model

### Phase 4 — PQC Integration
- [x] ML-KEM, ML-DSA, SLH-DSA eval, hybrid support, interop tests

### Phase 5 — Compatibility and Migration
- [x] Compatibility reports, cert/TLS assessment, simulate/execute, rollback, validation

### Phase 6 — Enterprise Platform
- [x] Dashboard, policy, orchestration, compliance templates (deepen RBAC/multi-tenant next)

### Phase 7 — Global Ecosystem
- [x] SDKs, K8s/Docker/Terraform, deployment docs (expand plugins/i18n next)

## Product strategy

| Line | Focus |
|------|--------|
| Community | Discovery, assessment, PQC, planning, reporting |
| Enterprise | Dashboards, policy, orchestration, compliance evidence |
| Ecosystem | SDKs, APIs, adapters, deploy templates |

## Next increments (post-0.1.0)

- [ ] Deeper RBAC / multi-environment enterprise controls  
- [ ] Optional native OQS OpenSSL module dispatch for PQC  
- [ ] Broader official KATs / fuzzing harnesses  
- [ ] Signed release provenance automation  
