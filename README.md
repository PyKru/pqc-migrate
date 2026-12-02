# PQC Migrate

**Vendor-neutral PQC migration intelligence and assurance**  
**Package:** [`0.1.0`](./package.json) · **License:** [Apache-2.0](./LICENSE)

PQC Migrate helps organizations **discover, plan, execute, verify, and recover** post-quantum cryptography migrations through a local-first, policy-driven assurance framework — without forcing a single vendor stack, CA, HSM, or scanner.

It is **not** a drop-in RSA replacement, **not** a claim that RSA-2048 is classically broken today, and **not** third-party certification or FIPS 140-3 validation.

![PQC Migrate social preview](./docs/media/social-preview.jpg)

**Navigate:** [Demo](#demo) · [Quick start](#quick-start) · [Architecture](#architecture) · [Capabilities](#implemented-capabilities) · [Security model](#security-model-and-trust-boundaries) · [Testing](#testing-and-verification) · [Roadmap](#roadmap) · [Docs](./docs/README.md) · [Limitations](./LIMITATIONS.md)

---

## Why this matters

Classical public-key algorithms (RSA, finite-field / elliptic-curve Diffie–Hellman and signatures) remain widely deployed. A sufficiently capable cryptanalytically relevant quantum computer would threaten those primitives. Organizations also face **harvest-now, decrypt-later** risk: ciphertext captured today may be decrypted when quantum capability arrives.

What teams need before a chaotic cutover:

1. **Visibility** into where classical crypto still runs  
2. **Planning** for hybrid coexistence and sequenced PQC adoption  
3. **Policy** that refuses silent classical downgrades  
4. **Evidence** that a migration step actually happened — and can be independently checked  
5. **Recovery** when a migration process is interrupted  

PQC Migrate addresses that workflow as a **vendor-neutral intelligence and assurance layer**. It normalizes cryptographic signals (native discovery, CycloneDX CBOM, optional adapters) into actionable, explainable, verifiable outputs.

> **Responsible quantum-threat language:** This project treats RSA-2048 and similar classical PKI as **vulnerable to sufficiently capable quantum computers**. It does **not** claim a demonstrated classical break of RSA-2048, and it does not treat research rumors as operational proof.

---

## Demo

### Assurance storyline (current product focus)

Terminal capture built from **real** `npm` command output (readiness 26/26 incl. assurance bind, assurance 5/5, P0.1 + full suite):

![Assurance demo GIF](./docs/media/assurance-demo.gif)

- Video: [`docs/media/assurance-demo.mp4`](./docs/media/assurance-demo.mp4)  
- Recording script / checklist: [`docs/media/assurance-demo-recording.md`](./docs/media/assurance-demo-recording.md)  
- Regenerate: `bash scripts/record-assurance-demo-capture.sh`

```bash
npm run demo:migration-readiness   # hybrid / PQ readiness — 26/26 (synthetic estate + assurance bind)
npm run demo:migration-assurance   # evidence, downgrade reject, process-crash rollback — 5/5
npm run test:assurance:p0-1        # symlink containment + durable-commit fail-closed
```

### Estate discovery walkthrough (design-partner)

Synthetic `examples/sample-estate` only — discover → assess → plan → report. Does **not** demonstrate the full assurance stack.

https://github.com/user-attachments/assets/19925722-2e3f-4e39-9572-7dff306291bc

In-repo: [`docs/media/design-partner-demo.mp4`](./docs/media/design-partner-demo.mp4) · [`docs/media/design-partner-demo.gif`](./docs/media/design-partner-demo.gif)

---

## Vision and positioning

**Positioning:** a vendor-neutral **PQC migration intelligence and assurance platform** (local-first).

| Intended workflow | Status in `0.1.0` |
|-------------------|-------------------|
| 1. Discover cryptographic assets | **Implemented** (CLI + synthetic estates) |
| 2. Inventory / CBOM normalize | **Implemented** (CycloneDX 1.6 export/import/validate) |
| 3. Assess migration risk | **Implemented** (explainable scores; operator posture dial) |
| 4. Plan hybrid → PQ | **Implemented** (planning outputs; not fleet mutator) |
| 5. Execute hybrid / PQC transitions | **Implemented** in demos & engines (local crypto) |
| 6. Verify policy + cryptographic outcomes | **Implemented** (independent verifier + policy engine) |
| 7. Preserve operation-bound evidence | **Implemented** (assurance store + trust receipts) |
| 8. Recover from interrupted operations | **Implemented** (process-crash resume/rollback + durable commit) |

**Roadmap / gaps (not claimed as done):** production orchestration across real estates, independent organizational attestation, FIPS validation, OpenSSL OQS PQ execution as a verified default, full multi-provider hybrid stacks. See [`docs/production-orchestration-gap-analysis.md`](./docs/production-orchestration-gap-analysis.md) and [`docs/competitive-executive-summary.md`](./docs/competitive-executive-summary.md).

---

## Architecture

![RSA/ECDH application → PQC migration architecture](./docs/media/rsa-ecdh-pqc-migration-architecture.png)

```mermaid
flowchart TB
  subgraph inputs [Inputs]
    Estate[Local estate paths]
    CBOM[CycloneDX CBOM]
    Adapters[Optional adapters<br/>pqcscan / OQS detect]
  end

  subgraph core [PQC Migrate core]
    Discover[Discovery / inventory]
    Assess[Risk / maturity]
    Plan[Migration plan]
    Policy[Policy engine]
    Providers[Provider abstraction<br/>noble · mlkem-js · mldsa-wasm · …]
    Hybrid[Classical / hybrid / PQ execution]
  end

  subgraph assure [Migration assurance]
    Run[Durable run stages]
    Evidence[Operation-bound evidence]
    Trust[HMAC trust receipts<br/>store-local private/]
    Commit[durable-commit.json]
    Verify[Independent verifier]
    Recover[Resume / rollback]
  end

  Estate --> Discover
  CBOM --> Discover
  Adapters --> Discover
  Discover --> Assess --> Plan
  Plan --> Policy
  Policy --> Hybrid
  Providers --> Hybrid
  Hybrid --> Run
  Run --> Evidence
  Run --> Trust
  Run --> Commit
  Evidence --> Verify
  Trust --> Verify
  Commit --> Verify
  Policy --> Verify
  Run --> Recover
  Recover --> Evidence
```

Components map to `engines/`, `core/`, `migration/` (including `migration/assurance/`), `infrastructure/`, and `cli/`. The optional dashboard under `src/` does not hold private keys.

---

## Implemented capabilities

### Post-quantum cryptography

| Item | Detail | How to verify |
|------|--------|----------------|
| ML-KEM | 512 / 768 / 1024 via default `@noble/post-quantum` | `npm run test:gate:pqc` |
| ML-DSA | 44 / 65 / 87 via noble | same |
| Provider abstraction | noble, mlkem-js, mldsa-wasm, openssl classical, SoftHSM fixture, … | [`docs/migration/provider-compatibility.md`](./docs/migration/provider-compatibility.md) |
| Hybrid workflows | classical-only → hybrid-dual → pq-primary / pq-only | `npm run demo:migration-readiness` |

### Interoperability

| Item | Status |
|------|--------|
| Noble ↔ mlkem-js (ML-KEM) | Tested; external evidence under `docs/evidence/external/` |
| Noble ↔ mldsa-wasm (ML-DSA) | Tested; same |
| Full independent hybrid multi-provider stack | **Not claimed** |
| OpenSSL OQS PQ execution | Detection paths exist; **not** demonstrated as default execution on this project’s verified host narrative |

### Migration assurance

| Item | Status | Command / docs |
|------|--------|----------------|
| Operation-bound evidence | Implemented | `npm run demo:migration-assurance` |
| Independent verification | Implemented | `verifyAssuranceStore` / assurance suites |
| Tamper / stale / mismatch rejection | Implemented | `npm run test:assurance:adversarial` |
| Policy + downgrade resistance | Implemented | readiness + assurance demos |
| Trust receipts (HMAC, store-local) | Implemented | [`docs/migration/trust-receipt-security-model.md`](./docs/migration/trust-receipt-security-model.md) |
| Durable commit + fail-closed parse | Implemented (P0.1) | `npm run test:assurance:p0-1` · [`p0-1-durable-recovery.md`](./docs/migration/p0-1-durable-recovery.md) |
| Symlink / path containment | Implemented (P0.1) | [`p0-1-filesystem-containment.md`](./docs/migration/p0-1-filesystem-containment.md) |
| Process-crash rollback | Implemented | child exit 77 → resume/rollback |
| Independent closure of P0.1 | **Pending separate reviewer** | [`next-assurance-milestone.md`](./docs/migration/next-assurance-milestone.md) |

### Cryptographic discovery (normalized inventory)

Multi-collector engine under `discovery/` — TLS (allowlisted), certificates, source, dependencies, SSH — with explicit observation kinds, quantum classification, dedupe, and CBOM export.

```bash
npm run demo:discovery
npm run demo:passive-network
npm run test:discovery
npm run test:passive-network
npm run pqc -- discovery run --path ./examples/discovery-lab
npm run pqc -- discovery passive import --input ./examples/discovery-lab/passive-telemetry
```

Docs: [`docs/discovery/architecture.md`](./docs/discovery/architecture.md) · [`passive-network-architecture.md`](./docs/discovery/passive-network-architecture.md) · [`discovery-demo.md`](./docs/discovery/discovery-demo.md)

**Not claimed:** complete enterprise discovery, cloud collectors, full network visibility, or production detection accuracy.

### Cryptographic vulnerability intelligence

Connects allowlisted research disclosures to discovery inventory with evidence-backed exposure states (never silently confirming weak claims). Local synthetic lab only in v1 — remote NIST/CISA/NVD adapters are registered but disabled.

```bash
npm run demo:intelligence
npm run test:intelligence
```

Docs: [`docs/intelligence/architecture.md`](./docs/intelligence/architecture.md) · [`synthetic-demo.md`](./docs/intelligence/synthetic-demo.md) · [`final-engineering-report.md`](./docs/intelligence/final-engineering-report.md)

**Not claimed:** automated migration, production threat intel feed, or certification of research validity.

### CBOM

CycloneDX **1.6** export / validate / import — [`docs/cbom-interoperability.md`](./docs/cbom-interoperability.md) · discovery bridge [`docs/discovery/cbom-integration.md`](./docs/discovery/cbom-integration.md)

```bash
npm run pqc -- cbom export --path ./examples/sample-estate
npm run pqc -- cbom validate --file <cbom.json>
```

### Operational demonstrations

| Demo | Result (executed at README refresh) | Docs |
|------|-------------------------------------|------|
| `npm run demo:migration-readiness` | **26/26** pass (incl. assurance bind) | [`operational-readiness-demo.md`](./docs/migration/operational-readiness-demo.md) |
| `npm run demo:migration-assurance` | **5/5** pass | [`production-grade-assurance.md`](./docs/migration/production-grade-assurance.md) |

Both use **synthetic** fixtures — not a real enterprise deployment.

---

## Security model and trust boundaries

| Control | What it provides | What it does not |
|---------|------------------|------------------|
| HMAC trust receipts | Integrity vs writers who cannot access `private/trust.key` | Third-party attestation; defense against same-UID store writers who replace key **and** receipt |
| Independent policy verification | Live negotiation checks; rejects unauthorized RSA/classical | Trusting runner success flags alone |
| Evidence digests + durable commit | Multi-file persist consistency; malformed markers fail closed | Power-loss certification |
| Path containment | Rejects traversal + symlink escape (P0.1) | Absolute protection against privileged remount races |
| Operation locks | Cooperative exclusive lock (`skipLock` env-gated) | Distributed / cryptographic locking |
| Cryptographic rollback | Legacy-blob decrypt + plaintext hash checks | Status-only “rolled back” claims |

**Explicit trust-key limitation:** an attacker with write access to the migration store’s `private/` directory can replace the local HMAC trust anchor and re-sign receipts. Layer-3 policy still rejects unauthorized classical downgrades. Details: [`trust-receipt-security-model.md`](./docs/migration/trust-receipt-security-model.md).

Assurance boundary: [`docs/evidence/external/ASSURANCE-BOUNDARY.md`](./docs/evidence/external/ASSURANCE-BOUNDARY.md).

---

## Testing and verification

Executed after accuracy hardening: **263** tests green (`npm test`).

| Area | Command | What it verifies |
|------|---------|------------------|
| Full suite | `npm test` | Unit + integration (263) |
| Discovery engine | `npm run test:discovery` | Collectors, P0/P1 regressions, corpus v1 (20) |
| Cryptographic intelligence | `npm run test:intelligence` | Ingest, mapping, exposure, reassessment (12) |
| CRI research intelligence slice | `npm run test:cri` / `npm run demo:cri:cirg` / `npm run demo:cri:impact` | Shared research model + impact analysis + claim-mutation invalidation ([`docs/cri/engineering-12/`](./docs/cri/engineering-12/)) |
| Assurance | `npm run test:assurance` | Operation-bound assurance (12) |
| Adversarial assurance | `npm run test:assurance:adversarial` | Crash, authenticity, races (18) |
| P0 remediations | `npm run test:assurance:p0` | Path / trust / policy / commit / skipLock (7) |
| P0.1 containment | `npm run test:assurance:p0-1` | Symlink escape + torn commit (19) |
| Progressive gates | `npm run test:gates` | PQC · runtime · HSM/KMS · security |
| Migration readiness | `npm run demo:migration-readiness` | Operational readiness workflow (26/26; local-first assurance bind) |
| Migration assurance | `npm run demo:migration-assurance` | Evidence / downgrade / crash rollback (5/5) |

**Do not conflate:** unit/integration tests ≠ independent interoperability campaigns ≠ adversarial review ≠ third-party certification.

Claim checklist used for this README: [`docs/media/readme-claim-verification.md`](./docs/media/readme-claim-verification.md).

---

## Quick start

**Prerequisites:** Node.js `^20.19.0 \|\| ^22.13.0 \|\| >=24`, npm, git.

```bash
git clone <this-repo>
cd pqc-migrate
npm ci
node -p "require('./package.json').version"   # expect 0.1.0

# Discovery / assess / report (synthetic estate)
npm run pqc -- discover --path ./examples/sample-estate
npm run pqc -- assess --path ./examples/sample-estate
npm run pqc -- report --path ./examples/sample-estate --format html --out /tmp/pqc-report.html

# Migration demos
npm run demo:migration-readiness
npm run demo:migration-assurance

# Cryptographic discovery (synthetic lab)
npm run demo:discovery

# Cryptographic vulnerability intelligence (synthetic lab)
npm run demo:intelligence

# Tests
npm test
npm run test:discovery
npm run test:intelligence
npm run test:assurance:p0-1

# Optional docs / dashboard UI
npm run dev -- --port 3457
# http://127.0.0.1:3457/docs
```

Install matrix: [`docs/getting-started/install.md`](./docs/getting-started/install.md).  
Package is `"private": true` today — install from source/git.

**Honesty invariants:** SoftHSM ≠ physical HSM · `cloud-kms-mock` ≠ live cloud · KATs ≠ FIPS.

---

## Repository layout

| Path | Purpose |
|------|---------|
| `engines/` | Facades (discovery, risk, PQC, compatibility, migration, validation, policy) |
| `core/` | Crypto, providers, policy, CBOM, reporting |
| `migration/` | Assessment, execution, rollback, **assurance** |
| `infrastructure/` | Certificates, TLS |
| `cli/` | `pqc-migrate` CLI |
| `src/` | Optional dashboard (no private keys) |
| `examples/` | Synthetic estates / demo apps |
| `docs/` | Design, pilot, migration assurance, competitive analysis |

---

## Roadmap

| Near term | Later |
|-----------|--------|
| Independent P0.1 reverification | Competitive Benchmark v4 (evidence-authenticated differentiation) |
| Design-partner pilot (one org) | Stronger trust anchors (external / KMS-backed MAC) |
| CBOM golden-file deepenings | Production orchestration (explicitly out of “done” today) |

Phase notes: [`docs/pilot/PHASE-ENTERPRISE-PILOT-READINESS.md`](./docs/pilot/PHASE-ENTERPRISE-PILOT-READINESS.md) · next assurance: [`docs/migration/next-assurance-milestone.md`](./docs/migration/next-assurance-milestone.md).

---

## Contributing

[`CONTRIBUTING.md`](./CONTRIBUTING.md) · [`SECURITY.md`](./SECURITY.md) · [`docs/design/DEVELOPMENT.md`](./docs/design/DEVELOPMENT.md)

Keep v0.1.0 stable unless a deliberate release decision says otherwise. Prefer fixing assurance and honesty gates over feature sprawl.

---

## License

Apache-2.0 — see [LICENSE](./LICENSE).
