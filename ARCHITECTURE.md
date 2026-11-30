# ARCHITECTURE.md — PQC Migrate engineering contract

This document is the **technical blueprint** for every contributor and coding agent.
If implementation conflicts with this file, update the code *or* amend this document
in the same change — never leave them divergent.

## 1. Technical identity

| Field | Value |
|-------|-------|
| Name | **PQC Migrate** |
| Category | Post-Quantum Cryptographic **Migration Platform** |
| Not | A proprietary crypto library or new algorithm suite |
| Objective | Make post-quantum readiness an **infrastructure upgrade**, not a rip-and-replace |

Organizations use PQC Migrate to:

1. Discover cryptographic dependencies  
2. Identify quantum-vulnerable infrastructure  
3. Prioritize migration risks  
4. Introduce standardized PQC (NIST FIPS 203/204/205)  
5. Maintain interoperability with legacy systems  
6. Migrate without disrupting operations  
7. Measure readiness via the maturity model  

## 2. Illustrative migration architecture

```
┌─────────────────────────────────────────────────────────┐
│           Existing enterprise infrastructure            │
│     RSA · ECC · TLS · APIs · Certificates · Databases   │
└───────────────────────────┬─────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────┐
│        PQC Migration & Compatibility Layer              │
│   Discovery · Risk · Policy · Negotiation · Migration   │
│              · Validation · PQC Engine                  │
└───────────────┬─────────────────────┬───────────────────┘
                │                     │
                ▼                     ▼
┌───────────────────────┐   ┌─────────────────────────────┐
│ Legacy systems        │   │ PQC systems                 │
│ Continue operating    │   │ Adopt standardized          │
│ with classical crypto │   │ quantum-resistant crypto    │
│ where necessary       │   │                             │
└───────────────────────┘   └─────────────────────────────┘

Gradual migration · verified interoperability · controlled retirement
```

## 3. Seven engines (interfaces)

All engines expose pure TypeScript modules with auditable inputs/outputs.
No engine may invent cryptographic primitives.

| # | Engine | Purpose | Primary modules |
|---|--------|---------|-----------------|
| 1 | **Discovery** | Read-only inventory of crypto deps | `migration/discovery`, `infrastructure/{certificates,tls,ssh,databases,cloud}`, `engines/discovery` |
| 2 | **Risk** | Explainable exposure & priority | `migration/assessment`, `engines/risk` |
| 3 | **PQC** | ML-KEM / ML-DSA / SLH-DSA ops | `core/crypto`, `core/providers`, `core/algorithm-registry`, `engines/pqc` |
| 4 | **Compatibility** | Classical ↔ PQC coexistence | `core/compatibility`, `engines/compatibility` |
| 5 | **Migration** | Staged authorized transitions | `migration/execution`, `migration/planning`, `migration/orchestration`, `migration/rollback`, `engines/migration` |
| 6 | **Validation** | Continuity & crypto proofs | `migration/validation`, `engines/validation` |
| 7 | **Policy** | Algorithm/phase governance | `core/policy-engine`, `engines/policy` |

Facade entrypoints under `engines/*` re-export stable APIs for agents and SDKs.
Canonical implementations may live in `core/` / `migration/` / `infrastructure/`.

### Engine data flow (Foundation Release)

```
discover(path) → DiscoveryReport
      │
      ├→ inventoryCertificates / assessTls / assessEncryptedData
      │
      ▼
assess(report, weights) → AssessmentReport + MaturityAssessment
      │
      ▼
plan(...) → SequencingReport / recommendations
      │
      ├→ compatibility(phase) → CompatibilityReport
      ├→ pqc demos (ML-KEM/ML-DSA) via providers
      └→ report JSON | YAML | HTML | CSV
```

Production mutation path (authorization required):

```
migration.simulate → validation.roundTrip
migration.execute(authorize=YES) → checkpoint → validation → optional rollback
```

## 4. Cryptographic boundaries

| Boundary | Rule |
|----------|------|
| Algorithms | NIST FIPS 203 (ML-KEM), 204 (ML-DSA), 205 (SLH-DSA eval); classical via OpenSSL |
| Providers | `noble-post-quantum`, `openssl-provider`, HSM/KMS adapters — swappable |
| Hybrid envelopes | Distinct RSA-OAEP + ML-KEM paths; AEAD payload; **not** naive secret concat |
| Hybrid KEM | X25519 + ML-KEM via HKDF (`HYBRID_KEM_DOMAIN`) with fixed vectors |
| Secrets | Never log/render private keys; dashboard uses `publicKeyringView`; seal-at-rest available |
| Destructive ops | Off by default; require explicit authorization |

Official references:

- [FIPS 203 — ML-KEM](https://csrc.nist.gov/pubs/fips/203/final)
- [FIPS 204 — ML-DSA](https://csrc.nist.gov/pubs/fips/204/final)
- [FIPS 205 — SLH-DSA](https://csrc.nist.gov/pubs/fips/205/final)

## 5. First product: PQC Discovery & Assessment

**Question answered:** *How exposed is my organization to future quantum computing threats?*

MVP capabilities (v0.1.0):

| Feature | Requirement |
|---------|-------------|
| RSA discovery | Identify RSA deps & key sizes |
| Certificate scanner | X.509 inventory (read-only) |
| TLS scanner | Classical / hybrid guidance |
| SSH / ECC / KMS / HSM hints | Inventory signals |
| Risk assessment | Configurable weighted scores |
| PQC integration | ML-KEM & ML-DSA demos |
| Migration planning | Recommendations + sequencing |
| Reporting | JSON, YAML, HTML, CSV |
| Maturity | Levels 0–5 with explanations |

## 6. PQC Readiness Maturity Model

Implemented in `engines/risk/maturity.ts` (proposed framework — **not** NIST certification).

| Level | Name | Gate (simplified) |
|------:|------|-------------------|
| 0 | Unknown | No inventory / empty scan |
| 1 | Discovered | ≥1 cryptographic asset inventoried |
| 2 | Assessed | Risk report with priorities produced |
| 3 | Prepared | Migration plan + PQC round-trip proof available |
| 4 | Hybrid | Active hybrid-dual / pq-primary evidence |
| 5 | Migrated | Approved systems pq-oriented; legacy retirement recorded |

Always explain: current level, gaps, next actions, blocking systems.

## 7. Technology stack (ADR summary)

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Language | TypeScript (Node 22+) | One codebase for CLI, API, dashboard, tests |
| PQC | `@noble/post-quantum` | Auditable JS implementing FIPS 203/204 |
| Classical | Node `crypto` / OpenSSL | Platform RSA, AES-GCM, X25519, scrypt |
| CLI | `tsx` + `cli/pqc-migrate.ts` | Zero-friction local runs |
| API / UI | Next.js App Router + React | Enterprise dashboard surface |
| Deploy | Docker / K8s / Terraform packs | Enterprise packaging |
| Tests | Vitest | Unit + negative + DoD evidence |

Full ADRs: `docs/adr/`.

## 8. API & CLI contracts

- HTTP: `integrations/api-contract.json` (additive within 0.x)  
- CLI: `pqc-migrate` — `discover`, `inventory`, `assess`, `report`, `plan`, `compatibility`, `certificates`, `tls`, `data`, `migration`, `security`, `bench`, `openssl`  
- Formats: `--format json|yaml|html|csv|text`  
- Authz: `--authorize YES` for production-changing paths  

## 9. Product lines (single core)

| Product | Scope in this repo |
|---------|-------------------|
| **Community** | CLI, engines, reports, examples, tests |
| **Enterprise** | Dashboard (`src/`), orchestration, policy UI, compliance templates |
| **Ecosystem** | `integrations/*`, `deployment/*`, provider adapters |

Do not fork the cryptographic core across products.

## 10. Security & quality gates

- Threat model: `docs/threat-model.md`  
- Evidence pack: `docs/security-evidence.md`, `npm run evidence`  
- Independent review record: `docs/evidence/external/REVIEW.md`  
- Negative/edge suites must stay green  
- CI: `.github/workflows/ci.yml`  

## 11. Non-goals (v0.1.x)

- Custom TLS handshakes outside stack support  
- Automatic certificate invalidation  
- Claiming whole-product FIPS 140-3 validation  
- Silent algorithm downgrades  
- Requiring private-key extraction for discovery  

## 12. Change protocol

1. Read `SKILL.md` + this file  
2. Identify engine + acceptance criteria  
3. Implement behind existing interfaces  
4. Add/adjust tests  
5. Update docs if behavior changes  
6. Keep destructive paths opt-in  

---

*PQC Migrate: Making the global transition to post-quantum cryptography practical.*
