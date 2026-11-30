# PQC Migrate

**Infrastructure visibility and PQC migration-planning layer**  
**Package version:** `0.1.0` · **Active phase:** [Enterprise Pilot Readiness](./docs/pilot/PHASE-ENTERPRISE-PILOT-READINESS.md) (pilot preparation — not feature development)  
**Suite:** **224** tests exact (floor ≥157) · four progressive gates · [Evidence register](./docs/evidence/REGISTER.md)

PQC Migrate is an open-source **infrastructure visibility and migration-planning layer** for post-quantum readiness — not a drop-in RSA replacement, and not a product that declares RSA-2048 immediately obsolete. It helps organizations see cryptographic exposure and plan a **safe transition** toward standardized PQC (NIST ML-KEM / ML-DSA) while classical systems continue to run.

**Central principle:** PQC Migrate does **not** need to discover everything itself. It makes cryptographic intelligence from different sources (native discovery, CycloneDX CBOM, optional pqcscan JSON, OQS capability probes) **actionable**, **explainable**, and **verifiable** — without rebuilding every scanner, CA, HSM, or KMS.

![PQC Migrate social preview](./docs/media/social-preview.jpg)

**Docs landing (local):** `npm run dev` → [http://127.0.0.1:3457/docs](http://127.0.0.1:3457/docs) · Dashboard: [http://127.0.0.1:3457/](http://127.0.0.1:3457/) · Full index: [`docs/README.md`](./docs/README.md)

**Navigate:** [Quick Start](#quick-start) · [Demonstration](#demonstration) · [Visual overview](#visual-overview) · [Provider matrix](./docs/migration/provider-compatibility.md) · [Reference estate demo](./docs/pilot/reference-estate-demo.md) · [Design-partner invite](./docs/pilot/design-partner-invite.md) · [Evaluation checklist](./docs/pilot/design-partner-evaluation-checklist.md) · [Install verify](./docs/getting-started/install.md) · [Limitations](./LIMITATIONS.md)

## Quick Start

From a clean machine:

```bash
npm ci
npm run pqc -- discover --path ./examples/sample-estate
npm run pqc -- assess --path ./examples/sample-estate
npm run pqc -- report --path ./examples/sample-estate --format html --out /tmp/pqc-report.html
npm run dev -- --port 3457
```

Then open **http://127.0.0.1:3457/docs** for the documentation landing page, or **/** for the control-center dashboard.

**Honesty:** SoftHSM ≠ physical HSM · `cloud-kms-mock` ≠ live cloud · KATs ≠ FIPS.

**Assurance boundary (do not weaken):** This package provides locally reproducible cryptographic interoperability and execution evidence. It is not third-party certification, independent organizational attestation, or proof of FIPS 140-3 validation. ([full note](./docs/evidence/external/ASSURANCE-BOUNDARY.md))

Full verify matrix (lint, build, tests, gates, SoftHSM, pilot, evidence): [`docs/getting-started/install.md`](./docs/getting-started/install.md).

Also useful: `plan`, `certificates inspect`, `tls assess`, `ssh assess`, `maturity`, `estate assess`. Reports export as **JSON**, **YAML**, **HTML**, and **CSV**.

## Demonstration

**Operational migration readiness (reproducible):** inventory → policy → classical | PQ → evidence — no silent downgrades.

```bash
npm run demo:migration-readiness
npm run demo:migration-assurance          # operation-bound evidence + process-crash rollback
npm run test:assurance                    # baseline acceptance (process-crash recovery)
npm run test:assurance:adversarial        # crash windows, idempotency, authenticity, races, FS, crypto rollback
npm run test:assurance:p0                 # P0 remediation: path/trust/policy/commit/skipLock
```

Architecture: [`docs/media/rsa-ecdh-pqc-migration-architecture.png`](./docs/media/rsa-ecdh-pqc-migration-architecture.png) · Guide: [`docs/migration/operational-readiness-demo.md`](./docs/migration/operational-readiness-demo.md) · Assurance: [`docs/migration/production-grade-assurance.md`](./docs/migration/production-grade-assurance.md) · Evidence: `docs/evidence/migration-readiness/`

**Design-partner demo (~3–4 min, synthetic `sample-estate` only):** start → discover → RSA/ECC findings → risk scores → hybrid→PQ plan → evidence export.

https://github.com/user-attachments/assets/19925722-2e3f-4e39-9572-7dff306291bc

- **Plays on GitHub:** narrated MP4 via the GitHub `user-attachments` embed above (in-repo `.mp4` paths do not inline-play).  
- **In-repo copies:** [`docs/media/design-partner-demo.mp4`](./docs/media/design-partner-demo.mp4) · GIF walkthrough [`docs/media/design-partner-demo.gif`](./docs/media/design-partner-demo.gif) · short overview [`docs/media/demo-workflow.gif`](./docs/media/demo-workflow.gif)  
- Local app: `/design-partner-demo.mp4` when `npm run dev` is running.

## Visual overview

How the platform walks an estate from inventory to validated PQ readiness:

![PQC Migrate lifecycle: Discover → Assess → Plan → Hybrid → Migrate → Validate](./docs/media/workflow-lifecycle.svg)

![Classical estate → hybrid dual-stack → pure PQ destination](./docs/media/hybrid-coexistence.svg)

| Asset | What it shows |
|-------|----------------|
| [`docs/media/social-preview.jpg`](./docs/media/social-preview.jpg) | Social / Open Graph preview (`public/og.jpg`) |
| [`docs/media/workflow-lifecycle.svg`](./docs/media/workflow-lifecycle.svg) | Six-stage product workflow |
| [`docs/media/hybrid-coexistence.svg`](./docs/media/hybrid-coexistence.svg) | Classical → hybrid → pure PQ path |
| [`docs/media/design-partner-demo.gif`](./docs/media/design-partner-demo.gif) | Full design-partner walkthrough (plays on GitHub) |
| [`docs/media/demo-workflow.gif`](./docs/media/demo-workflow.gif) | Short animated overview |

<details>
<summary>Illustrated versions (JPG) + Mermaid flowchart</summary>

![Workflow overview illustration](./docs/media/workflow-overview.jpg)

![Hybrid coexistence illustration](./docs/media/hybrid-coexistence.jpg)

```mermaid
flowchart LR
  A[Discover<br/>read-only inventory] --> B[Assess<br/>risk + maturity]
  B --> C[Plan<br/>hybrid → pure PQ]
  C --> D[Hybrid coexist<br/>RSA + ML-KEM / dual-sign]
  D --> E[Migrate<br/>simulate · cutover · rollback]
  E --> F[Validate<br/>proofs · gates · evidence]
```

</details>

## Mission

- Discover cryptographic dependencies  
- Identify quantum-vulnerable infrastructure  
- Prioritize migration risks  
- Introduce standardized PQC (NIST ML-KEM / ML-DSA)  
- Maintain interoperability with legacy systems  
- Migrate without disrupting business operations  
- Measure readiness with a clear maturity model  

**Positioning:** visibility + planning first; hybrid coexistence is **transition-only**; pure-PQ is a destination profile — not an overnight RSA retirement.  
RSA-2048 is treated as **vulnerable to sufficiently capable quantum computers** (including harvest-now-decrypt-later risk). This project does **not** claim RSA-2048 is classically broken today, and does **not** market PQC Migrate as making RSA immediately obsolete. Public break rumors are **not** evidence — use operator-selected `--posture baseline|elevated|emergency` only as a planning dial ([`skills/rsa-urgency-readiness/SKILL.md`](./skills/rsa-urgency-readiness/SKILL.md)).

**Next major achievement:** one organization independently evaluating the product in a controlled design-partner pilot — not another engineering feature milestone ([`docs/pilot/design-partner-invite.md`](./docs/pilot/design-partner-invite.md)).

## Seven engines

| Engine | Role |
|--------|------|
| Discovery | Read-only inventory (RSA, ECC, TLS, SSH, certs, KMS/HSM hints, …) |
| Risk | Explainable scoring + **maturity levels 0–5** |
| PQC | ML-KEM / ML-DSA / SLH-DSA via providers |
| Compatibility | Classical ↔ PQC coexistence |
| Migration | Simulate / execute / orchestrate / rollback |
| Validation | Round-trip and path proofs |
| Policy | Phases, authz, downgrade controls |

### Foundation documents

Root holds conventions + normative SoTs; design narratives live under [`docs/`](./docs/README.md).

| File | Role |
|------|------|
| [`SKILL.md`](./SKILL.md) | Development instructions for AI coding agents |
| [`docs/design/architecture.md`](./docs/design/architecture.md) | Technical blueprint (components, interfaces, flows) |
| [`CONTRACTS.md`](./CONTRACTS.md) | Normative v0.1.0 detail contracts (schemas, formulas, RBAC, HTTP) |
| [`docs/design/threat-model.md`](./docs/design/threat-model.md) | Security boundaries, adversaries, mitigations |
| [`docs/design/roadmap.md`](./docs/design/roadmap.md) | Milestones, MVP acceptance criteria, releases |
| [`LIMITATIONS.md`](./LIMITATIONS.md) | Progressive limitations (gate-locked) |

### Architectural stance

**Modular · provider-independent · local-first.** Organizations run discovery inside their own infrastructure; cryptographic inventory does not need to leave their environment; providers are swappable; Enterprise management is optional; migration stays under organizational control — especially for government, banking, healthcare, and critical infrastructure.

### Extended CLI (after Quick Start)

```bash
npm run pqc -- assess --path ./examples/enterprise-estate --posture elevated
npm run pqc -- estate assess --path ./examples/enterprise-estate --posture emergency
npm run pqc -- certificates inspect --path ./examples/sample-estate
npm run pqc -- tls assess --path ./examples/sample-estate
npm run pqc -- ssh assess --path ./examples/sample-estate
npm run pqc -- hsm provision --label lab
npm run pqc -- kms create --alias lab-kek
# Optional authorized probes:
# npm run pqc -- tls endpoint --host example.com --authorize YES
# npm run pqc -- discover --path . --runtime --pid $$ --authorize YES
```

`"private": true` — install from source/git today; public npm CLI distribution needs a deliberate packaging plan ([`docs/getting-started/install.md`](./docs/getting-started/install.md)).

Certification readiness (what is / is not claimed): [`docs/security/certification-readiness.md`](./docs/security/certification-readiness.md)

### Progressive limitations & gates

We do **not** claim zero limitations. Track them in [`LIMITATIONS.md`](./LIMITATIONS.md).

| Track | Gate | Command |
|-------|------|---------|
| PQC correctness / interop | `gates/pqc-correctness` | `npm run test:gate:pqc` |
| Runtime discovery & TLS *(independent product)* | `gates/runtime-visibility` | `npm run test:gate:runtime` |
| HSM/KMS custody *(independent product)* | `gates/hsm-kms` | `npm run test:gate:hsm-kms` |
| Security assurance | `gates/security-assurance` | `npm run test:gate:security` |

```bash
npm run test:gates
npm run limitations:status
```

## Product lines

1. **Community** — CLI, engines, reports, examples (standalone / local-first)  
2. **Enterprise** — optional dashboard, orchestration, policy, compliance templates  
3. **Ecosystem** — SDKs (`integrations/`), deployment packs  

## Repository layout

| Path | Purpose |
|------|---------|
| `engines/` | Stable facades for the seven engines |
| `core/` | Crypto, providers, policy, compatibility, reporting |
| `migration/` | Discovery, assessment, execution, validation, orchestration |
| `infrastructure/` | Certificates, TLS |
| `cli/` | `pqc-migrate` |
| `src/` | Enterprise dashboard (no private keys) |
| `docs/` | Standards, threat model, milestone, ADRs |
| `examples/sample-estate/` | Synthetic estate for demos |

## Milestone 0.1.0 — Foundation Release

See [`docs/milestones/MILESTONE-0.1.0.md`](./docs/milestones/MILESTONE-0.1.0.md).  
Acceptance: discover estate → assess risk → emit migration plan/report — **no destructive defaults**.

### Active phase: Enterprise Pilot Readiness

The next milestone is proving the existing product can be **deployed, operated, and trusted** in a realistic enterprise environment — not feature expansion. Version stays **0.1.0**; preserve the **224-test** suite (floor ≥157) and four progressive gates.

| Pointer | |
|---------|---|
| Phase declaration | [`docs/pilot/PHASE-ENTERPRISE-PILOT-READINESS.md`](./docs/pilot/PHASE-ENTERPRISE-PILOT-READINESS.md) |
| Progress vs enterprise use | [`docs/pilot/progress-enterprise-readiness.md`](./docs/pilot/progress-enterprise-readiness.md) — pilot-ready; AWS KMS adapter live-capable |
| Production custody | [`docs/pilot/production-custody.md`](./docs/pilot/production-custody.md) — `PQC_PRODUCTION=1` go/no-go; not a FIPS claim |
| Pilot acceptance report | [`docs/pilot/enterprise-pilot-acceptance.md`](./docs/pilot/enterprise-pilot-acceptance.md) |
| Design-partner invite | [`docs/pilot/design-partner-invite.md`](./docs/pilot/design-partner-invite.md) — reference estate passed; invite **one** org next |
| Agent skill | [`skills/enterprise-pilot-readiness/SKILL.md`](./skills/enterprise-pilot-readiness/SKILL.md) |
| RSA urgency skill | [`skills/rsa-urgency-readiness/SKILL.md`](./skills/rsa-urgency-readiness/SKILL.md) — Waves 1–4: posture, pure-PQ destination, historical playbook, custody honesty |
| Historical RSA playbook | [`docs/pilot/rsa-historical-playbook.md`](./docs/pilot/rsa-historical-playbook.md) |
| Pilot pack | [`docs/pilot/pilot-readiness.md`](./docs/pilot/pilot-readiness.md) · `install:smoke` · `deploy:validate` · `pilot:validate` |
| Realistic estate | [`examples/enterprise-estate`](./examples/enterprise-estate) · `estate:assess` |
| Validation deepenings | [`docs/milestones/MILESTONE-0.1.0-VALIDATION-GAP.md`](./docs/milestones/MILESTONE-0.1.0-VALIDATION-GAP.md) |

## Development standards

[`docs/design/DEVELOPMENT.md`](./docs/design/DEVELOPMENT.md) · [`SECURITY.md`](./SECURITY.md) · [`docs/security/security-scanning.md`](./docs/security/security-scanning.md) · [`CONTRIBUTING.md`](./CONTRIBUTING.md)

Scanner matrix (coverage, SCA, SAST, secrets, IaC, vuln, DAST; IAST documented N/A): `.github/workflows/security.yml` + `npm run test:coverage`. SoftHSM PKCS#11 fixture runs in `gate-hsm-kms`; parser fuzz via `npm run test:fuzz`.

```bash
npm run bench
npm run evidence
npm run test:fuzz
```

## License

Apache-2.0 — see [LICENSE](./LICENSE).
