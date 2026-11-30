# Product lines

PQC Migrate ships as one core with three product lenses:

## Community

Open-source foundation in this repository:

- Seven engines (`engines/*`)
- CLI `pqc-migrate`
- Discovery/assessment reports (JSON/YAML/HTML/CSV)
- Examples and tests

## Enterprise

Centralized operations surfaces:

- Dashboard (`src/`)
- Policy packs (`core/policy-engine/packs.ts`)
- Orchestration + audit + RBAC
- Compliance templates (`docs/compliance`)

## Ecosystem

Integrations and packaging:

- SDKs under `integrations/` (TS, Python, Go, Java, .NET, C headers, OpenSSL, Windows, IdP)
- Deployment packs (`deployment/docker|kubernetes|terraform`)

The cryptographic engine is shared — products must not fork primitives.
