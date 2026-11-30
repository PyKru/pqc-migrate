# Documentation index

PQC Migrate keeps a **small root** for conventions and normative SoTs, and puts narrative / design / pilot docs here.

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
| [architecture.md](./architecture.md) | Technical blueprint |
| [threat-model.md](./threat-model.md) | Adversaries, boundaries, mitigations |
| [roadmap.md](./roadmap.md) | Milestones and acceptance criteria |
| [DEVELOPMENT.md](./DEVELOPMENT.md) | Local development notes |
| [PRODUCTS.md](./PRODUCTS.md) | Product surface map |
| [VISION-CHECKLIST.md](./VISION-CHECKLIST.md) | Vision checklist |

## Getting started & ops

| Doc | Role |
|-----|------|
| [install.md](./install.md) | Clean-machine install + verify matrix |
| [pilot-readiness.md](./pilot-readiness.md) | Pilot pack |
| [production-custody.md](./production-custody.md) | AWS KMS / production go-no-go |
| [enterprise-deployment.md](./enterprise-deployment.md) | Deploy patterns |
| [api-reference.md](./api-reference.md) | HTTP / API surface |

## Security & assurance

| Doc | Role |
|-----|------|
| [certification-readiness.md](./certification-readiness.md) | What is / is not claimed |
| [security-assessment.md](./security-assessment.md) | Assessment scorecard |
| [security-evidence.md](./security-evidence.md) | Evidence pack map |
| [security-scanning.md](./security-scanning.md) | Scanner matrix |
| [cryptographic-standards.md](./cryptographic-standards.md) | FIPS 203/204/205 usage |
| [compliance.md](./compliance.md) | Compliance pointers |

## Pilot & enterprise phase

| Doc | Role |
|-----|------|
| [PHASE-ENTERPRISE-PILOT-READINESS.md](./PHASE-ENTERPRISE-PILOT-READINESS.md) | Active phase |
| [progress-enterprise-readiness.md](./progress-enterprise-readiness.md) | Qualitative readiness ladder |
| [enterprise-pilot-acceptance.md](./enterprise-pilot-acceptance.md) | Acceptance artifact |
| [design-partner-invite.md](./design-partner-invite.md) | Invite pack |
| [rsa-historical-playbook.md](./rsa-historical-playbook.md) | Break-glass historical playbook |

## Milestones (archive-ish)

| Doc | Role |
|-----|------|
| [MILESTONE-0.1.0.md](./MILESTONE-0.1.0.md) | 0.1.0 criteria |
| [MILESTONE-0.1.0-PILOT-READINESS.md](./MILESTONE-0.1.0-PILOT-READINESS.md) | Pilot readiness milestone |
| [MILESTONE-0.1.0-VALIDATION-GAP.md](./MILESTONE-0.1.0-VALIDATION-GAP.md) | Validation gaps |

## Compatibility & migration

| Doc | Role |
|-----|------|
| [compatibility.md](./compatibility.md) | Classical ↔ PQC coexistence |
| [provider-compatibility.md](./provider-compatibility.md) | Provider matrix |
| [interoperability.md](./interoperability.md) | Interop notes |
| [certificate-interop.md](./certificate-interop.md) | Cert paths |
| [migration-guide.md](./migration-guide.md) | Migration guide |
| [data-migration.md](./data-migration.md) | Data/blob paths |
| [performance.md](./performance.md) | Perf notes |

## Evidence

Runtime evidence JSON and external review notes live under [`evidence/`](./evidence/). ADRs under [`adr/`](./adr/).

**Honesty invariants:** SoftHSM ≠ physical HSM · mock cloud KMS ≠ live cloud · KATs ≠ FIPS validation.
