# Product lines

PQC Migrate is an **infrastructure visibility and migration-planning layer** for a safe transition toward standardized PQC — not an RSA drop-in replacement product line, and not a claim that RSA-2048 is immediately obsolete.

## Central product principle

**PQC Migrate does not need to discover everything itself.** It needs to make cryptographic intelligence from different sources **actionable**, **explainable**, and **verifiable**.

That stance is deliberate: scanners, PKI products, HSMs, KMS platforms, and enterprise security teams can contribute inventory (filesystem finds, CBOMs, protocol scan JSON, provider detections) without PQC Migrate rebuilding every underlying technology. Native discovery remains available for local-first pilots; interoperability adapters and CycloneDX CBOM interchange are first-class so specialized tools keep owning their jobs.

It ships as one core with three product lenses:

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
