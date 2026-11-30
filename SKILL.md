---
name: pqc-migrate
description: Build PQC Migrate, an enterprise-grade, open-source post-quantum cryptographic discovery, assessment, compatibility, and migration platform. Enable organizations worldwide to transition from RSA-dependent and other quantum-vulnerable cryptographic infrastructure to standardized post-quantum cryptography without disrupting existing applications, certificates, APIs, or integrations.
---

# PQC Migrate — SKILL.md

## 1. Project Identity

**Project:** PQC Migrate  
**Repository:** pqc-migrate  
**Category:** Post-Quantum Cryptographic Migration Platform

**Mission:** Build an open-source, enterprise-grade platform that enables organizations worldwide to discover, assess, protect, and migrate existing cryptographic infrastructure to post-quantum cryptography.

**Core objective:** Make post-quantum readiness an achievable infrastructure upgrade rather than a disruptive infrastructure replacement.

The platform must support organizations regardless of their size, geography, industry, or existing technology stack.

### Project philosophy

PQC Migrate must enable organizations to:

1. Understand their existing cryptographic infrastructure.
2. Identify vulnerabilities associated with future quantum computing capabilities.
3. Protect existing encrypted data and cryptographic assets.
4. Introduce standardized post-quantum cryptographic mechanisms.
5. Maintain compatibility with existing infrastructure.
6. Gradually migrate systems without disrupting business operations.
7. Verify and measure their post-quantum readiness.

## 2. Fundamental Engineering Principles

- Never invent proprietary cryptographic algorithms.
- Use standardized and independently vetted cryptographic implementations.
- Do not assume RSA-2048 has already been broken by classical computers.
- Recognize the threat from sufficiently capable quantum computers and harvest-now-decrypt-later attacks.
- Preserve existing RSA infrastructure during migration.
- Maintain backward compatibility wherever technically possible.
- Never perform destructive migration operations automatically.
- Never silently downgrade cryptographic security.
- Make cryptographic providers modular and replaceable.
- Separate cryptographic operations from application business logic.
- Require authorization for production modifications.
- Make every migration operation auditable.
- Prioritize operational continuity.
- Design for international deployment.

**This project is a cryptographic migration platform, not a new cryptographic algorithm.**

## 3. Product Architecture — Seven Engines

1. **Discovery Engine** — find cryptographic dependencies (read-only by default)
2. **Risk Assessment Engine** — explainable, configurable exposure scoring
3. **PQC Cryptographic Engine** — ML-KEM / ML-DSA / SLH-DSA via providers (FIPS 203/204/205)
4. **Compatibility Engine** — classical ↔ PQC coexistence without silent downgrade
5. **Migration Engine** — staged, authorized, reversible transitions
6. **Validation Engine** — prove continuity, integrity, and crypto correctness
7. **Policy Engine** — govern algorithms, phases, and approvals

Module mapping and interfaces: see root `ARCHITECTURE.md` (engineering contract).

## 4–20. Full product specification

Detailed requirements for engines, discovery MVP, maturity model, certificates/TLS, CLI, dashboard, integrations, standards, security, testing, roadmap Phases 1–7, v0.1.0 Definition of Done, Community/Enterprise/Ecosystem products, and AI coding-agent instructions are binding for this repository.

Authoritative engineering blueprint: **`ARCHITECTURE.md`**.  
Roadmap and milestone tracking: **`ROADMAP.md`**.  
Threat model and evidence: **`docs/threat-model.md`**, **`docs/security-evidence.md`**.

### PQC Readiness Maturity Model (proposed — not NIST certification)

| Level | Name | Meaning |
|------:|------|---------|
| 0 | Unknown | No sufficient inventory |
| 1 | Discovered | Assets inventoried |
| 2 | Assessed | Risks and priorities established |
| 3 | Prepared | Plans and PQC paths tested |
| 4 | Hybrid | Classical + PQC coexist in supported configs |
| 5 | Migrated | Approved systems transitioned; legacy retired where appropriate |

Never equate maturity level with guaranteed quantum security.

### Initial release: v0.1.0 — Foundation Release

Prove discovery + assessment + safe migration preparation. No destructive defaults. Do not mark production-ready solely because MVP tests pass.

### Product strategy

1. **PQC Migrate Community** — open-source discovery, assessment, PQC, planning, reporting  
2. **PQC Migrate Enterprise** — dashboard, policy, orchestration, compliance evidence  
3. **PQC Migrate Ecosystem** — SDKs, APIs, plugins, deployment templates  

### AI coding agent instructions (mandatory)

Inspect the repo; read `SKILL.md` and `ARCHITECTURE.md` before implementing; preserve working behavior; never invent crypto; never expose private keys; write tests; document limitations; prefer small verifiable steps.
