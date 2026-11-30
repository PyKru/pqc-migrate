# Documentation index

PQC Migrate keeps a **small root** for conventions and normative SoTs. Narrative docs live in topic folders below.

## Layout

| Folder | Contents |
|--------|----------|
| [`intelligence/`](./intelligence/) | Cryptographic vulnerability intelligence (research → exposure → recommend) |
| [`discovery/`](./discovery/) | Cryptographic discovery engine docs |
| [`design/`](./design/) | Architecture, threat model, roadmap, products, vision, development |
| [`getting-started/`](./getting-started/) | Install + verify matrix, API reference |
| [`security/`](./security/) | Certification, standards, evidence, scanning, compliance overview |
| [`pilot/`](./pilot/) | Pilot phase, acceptance, custody, design-partner invite |
| [`migration/`](./migration/) | Migration guides, compatibility, interop, performance |
| [`milestones/`](./milestones/) | Version milestone checklists |
| [`evidence/`](./evidence/) | Machine evidence JSON + external review (**path stable for CI**) |
| [`media/`](./media/) | Workflow diagrams, social preview, demo GIF/MP4 |
| [`migration/provider-compatibility.md`](./migration/provider-compatibility.md) | **Centralized** provider capability matrix (AWS mock vs live) |
| [`competitive-landscape.md`](./competitive-landscape.md) | External PQC tooling landscape (evidence-graded) |
| [`competitive-capability-matrix.md`](./competitive-capability-matrix.md) | Capability matrix vs peers (A–E categories) |
| [`product-differentiation.md`](./product-differentiation.md) | Differentiation + top opportunities |
| [`cbom-interoperability.md`](./cbom-interoperability.md) | CycloneDX 1.6 CBOM export/import |
| [`cbom-interoperability-roadmap.md`](./cbom-interoperability-roadmap.md) | CBOM phased roadmap |
| [`adapter-architecture.md`](./adapter-architecture.md) | Optional pqcscan / OQS adapters |
| [`provider-compatibility.md`](./provider-compatibility.md) | Interop lens (SoT remains migration/) |
| [`providers/oqs-capability-boundary.md`](./providers/oqs-capability-boundary.md) | OQS detection ≠ execution |
| [`providers/future-cryptoprovider-bundle.md`](./providers/future-cryptoprovider-bundle.md) | Requirements before OQS may execute |
| [`evidence/external/`](./evidence/external/) | External interop evidence + verify |
| [`evidence-package-specification.md`](./evidence-package-specification.md) | Design-partner evidence package |
| [`interoperability-validation.md`](./interoperability-validation.md) | Interop validation matrix |

**App docs landing:** run `npm run dev` and open `/docs` (dashboard remains `/`).  
**Design partner:** [`pilot/design-partner-invite.md`](./pilot/design-partner-invite.md) (4–6 week evaluation).
| [`adr/`](./adr/) | Architecture decision records |
| [`compliance/`](./compliance/) | Control-mapping templates |

## Root (do not relocate casually)

| File | Why it stays at repo root |
|------|---------------------------|
| [`README.md`](../README.md) | Project entry |
| [`AGENTS.md`](../AGENTS.md) | Cursor / Next agent rules (tooling may regenerate) |
| [`CONTRIBUTING.md`](../CONTRIBUTING.md) | Contributor convention |
| [`SECURITY.md`](../SECURITY.md) | Security-policy convention |
| [`SKILL.md`](../SKILL.md) | Agent / contributor development instructions |
| [`CONTRACTS.md`](../CONTRACTS.md) | Normative v0.1.0 IDL — locked by tests |
| [`LIMITATIONS.md`](../LIMITATIONS.md) | Progressive limitations — locked by gates / claim verifier |

## Design & planning

| Doc | Role |
|-----|------|
| [architecture.md](./design/architecture.md) | Technical blueprint |
| [threat-model.md](./design/threat-model.md) | Adversaries, boundaries, mitigations |
| [roadmap.md](./design/roadmap.md) | Milestones and acceptance criteria |
| [DEVELOPMENT.md](./design/DEVELOPMENT.md) | Local development notes |
| [PRODUCTS.md](./design/PRODUCTS.md) | Product surface map |
| [VISION-CHECKLIST.md](./design/VISION-CHECKLIST.md) | Vision checklist |

## Getting started & ops

| Doc | Role |
|-----|------|
| [install.md](./getting-started/install.md) | Clean-machine install + verify matrix |
| [pilot-readiness.md](./pilot/pilot-readiness.md) | Pilot pack |
| [production-custody.md](./pilot/production-custody.md) | AWS KMS / production go-no-go |
| [enterprise-deployment.md](./pilot/enterprise-deployment.md) | Deploy patterns |
| [api-reference.md](./getting-started/api-reference.md) | HTTP / API surface |

## Security & assurance

| Doc | Role |
|-----|------|
| [certification-readiness.md](./security/certification-readiness.md) | What is / is not claimed |
| [security-assessment.md](./security/security-assessment.md) | Assessment scorecard |
| [security-evidence.md](./security/security-evidence.md) | Evidence pack map |
| [security-scanning.md](./security/security-scanning.md) | Scanner matrix |
| [cryptographic-standards.md](./security/cryptographic-standards.md) | FIPS 203/204/205 usage |
| [compliance.md](./security/compliance.md) | Compliance pointers |

## Pilot & enterprise phase

| Doc | Role |
|-----|------|
| [PHASE-ENTERPRISE-PILOT-READINESS.md](./pilot/PHASE-ENTERPRISE-PILOT-READINESS.md) | Active phase |
| [progress-enterprise-readiness.md](./pilot/progress-enterprise-readiness.md) | Qualitative readiness ladder |
| [enterprise-pilot-acceptance.md](./pilot/enterprise-pilot-acceptance.md) | Acceptance artifact |
| [reference-estate-demo.md](./pilot/reference-estate-demo.md) | Reproducible enterprise-estate procedure |
| [design-partner-invite.md](./pilot/design-partner-invite.md) | Invite pack |
| [design-partner-evaluation-checklist.md](./pilot/design-partner-evaluation-checklist.md) | Partner evaluation checklist |
| [dependabot-review-2026-11-30.md](./pilot/dependabot-review-2026-11-30.md) | Dependabot decisions (all deferred) |
| [github-presentation-checklist.md](./pilot/github-presentation-checklist.md) | GitHub metadata owner checklist |
| [evidence-integrity-verification.md](./pilot/evidence-integrity-verification.md) | Evidence integrity final verification |
| [rsa-historical-playbook.md](./pilot/rsa-historical-playbook.md) | Break-glass historical playbook |
| [REGISTER.md](./evidence/REGISTER.md) | Authoritative evidence register |
| [provider-compatibility.md](./migration/provider-compatibility.md) | Authoritative provider capability matrix |

## Milestones (archive-ish)

| Doc | Role |
|-----|------|
| [MILESTONE-0.1.0.md](./milestones/MILESTONE-0.1.0.md) | 0.1.0 criteria |
| [MILESTONE-0.1.0-PILOT-READINESS.md](./milestones/MILESTONE-0.1.0-PILOT-READINESS.md) | Pilot readiness milestone |
| [MILESTONE-0.1.0-VALIDATION-GAP.md](./milestones/MILESTONE-0.1.0-VALIDATION-GAP.md) | Validation gaps |

## Compatibility & migration

| Doc | Role |
|-----|------|
| [compatibility.md](./migration/compatibility.md) | Classical ↔ PQC coexistence |
| [provider-compatibility.md](./migration/provider-compatibility.md) | Provider matrix |
| [interoperability.md](./migration/interoperability.md) | Interop notes |
| [certificate-interop.md](./migration/certificate-interop.md) | Cert paths |
| [migration-guide.md](./migration/migration-guide.md) | Migration guide |
| [data-migration.md](./migration/data-migration.md) | Data/blob paths |
| [performance.md](./migration/performance.md) | Perf notes |

## Evidence

Keep writing evidence under [`evidence/`](./evidence/) — CI, soak scripts, and custody status resolve those paths. ADRs under [`adr/`](./adr/).

**Honesty invariants:** SoftHSM ≠ physical HSM · mock cloud KMS ≠ live cloud · KATs ≠ FIPS validation.
