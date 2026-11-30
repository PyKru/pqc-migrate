---
name: pqc-migrate
description: Build PQC Migrate as an enterprise-grade, open-source infrastructure visibility and migration-planning layer for post-quantum readiness. Help organizations discover cryptographic exposure and plan a safe transition toward standardized PQC (NIST ML-KEM / ML-DSA) — not as an RSA drop-in replacement, and not as a claim that RSA-2048 is immediately obsolete.
---

# PQC Migrate — SKILL.md

## Document roles (read this first)

| File | Role |
|------|------|
| **`SKILL.md`** (this file) | **Development instructions** for AI coding agents and contributors — mission, principles, what to build |
| **`docs/design/architecture.md`** | **Technical blueprint** agents **must follow** — components, interfaces, data flows |
| **`CONTRACTS.md`** | **Normative detail IDL** for v0.1.0 — schemas, facades, formulas, state machines, RBAC, HTTP |
| **`docs/design/threat-model.md`** | Security boundaries, adversaries, risks, mitigations |
| **`docs/design/roadmap.md`** | Milestones, MVP acceptance criteria, release planning |
| **`LIMITATIONS.md`** | Visible, measurable limitations + progressive tracks/gates |
| **`gates/*/GATE.md`** | Independent release gates (PQC, runtime, HSM/KMS, assurance) |
| **`skills/enterprise-pilot-readiness/SKILL.md`** | Controlled enterprise pilot on stable **v0.1.0** — demo over feature sprawl |
| **`skills/rsa-urgency-readiness/SKILL.md`** | Compressed classical-RSA timeline planning (`baseline` \| `elevated` \| `emergency`) without false break claims |

**Rule:** Implement against `docs/design/architecture.md` + `CONTRACTS.md`. Do not invent parallel architectures or alternate wire/scoring contracts. If behavior changes, update the blueprint/contracts and code SoT in the same change.  
**Rule:** Do not claim “no limitations.” Update `LIMITATIONS.md` when gaps change. Runtime visibility and HSM/KMS are **independent products** — do not mark them complete via platform MVP alone.  
**Rule:** The project is in **Enterprise Pilot Readiness** ([`docs/pilot/PHASE-ENTERPRISE-PILOT-READINESS.md`](./docs/pilot/PHASE-ENTERPRISE-PILOT-READINESS.md)). For pilot/deploy/estate-demo work, follow [`skills/enterprise-pilot-readiness/SKILL.md`](./skills/enterprise-pilot-readiness/SKILL.md) — keep v0.1.0, preserve the 184-test suite (floor ≥157), deprioritize feature expansion, prioritize a coherent E2E estate demonstration.  
**Rule:** For RSA urgency / “what if classical RSA fails sooner” work, follow [`skills/rsa-urgency-readiness/SKILL.md`](./skills/rsa-urgency-readiness/SKILL.md) one wave at a time — never claim RSA-2048 is classically broken without public evidence; posture is always operator-selected.

---

## 1. Project Identity

**Project:** PQC Migrate  
**Repository:** pqc-migrate  
**Category:** Infrastructure visibility and PQC migration-planning layer

**Mission:** Build an open-source, enterprise-grade layer that helps organizations see cryptographic exposure and plan a safe transition toward standardized post-quantum cryptography — while classical systems continue to run.

**Core objective:** Make post-quantum readiness a planned infrastructure transition (visibility → hybrid coexistence → pure-PQ destination), not overnight RSA retirement and not a disruptive drop-in replacement product.

### Project philosophy

1. Understand existing cryptographic infrastructure.  
2. Identify vulnerabilities associated with future quantum computing capabilities.  
3. Protect existing encrypted data and cryptographic assets.  
4. Introduce standardized post-quantum cryptographic mechanisms.  
5. Maintain compatibility with existing infrastructure.  
6. Gradually migrate without disrupting business operations.  
7. Verify and measure post-quantum readiness.  

Support organizations regardless of size, geography, industry, or stack.

## 2. Fundamental Engineering Principles

- Never invent proprietary cryptographic algorithms.  
- Use standardized and independently vetted implementations.  
- Do not assume RSA-2048 has already been broken by classical computers.  
- Recognize CRQC and harvest-now-decrypt-later risk.  
- Preserve existing RSA infrastructure during migration.  
- Maintain backward compatibility wherever technically possible.  
- Never perform destructive migration automatically.  
- Never silently downgrade cryptographic security.  
- Make providers modular and replaceable (**provider-independent**).  
- Separate crypto from business logic.  
- Require authorization for production modifications.  
- Make every migration operation auditable.  
- Prioritize operational continuity.  
- Design for international deployment.  
- **Local-first:** organizations run discovery and migration inside their own infrastructure; sensitive inventory must not need to leave their environment.  
- **Org control:** migration operations remain under the organization’s authority — no vendor-required remote mutate path.  
- **Enterprise is optional:** core Community engines must work without an Enterprise management plane (important for government, banking, healthcare, and critical infrastructure).  

**This project is an infrastructure visibility and migration-planning layer for standardized PQC — not a new cryptographic algorithm, not an RSA drop-in replacement, and not a claim that RSA-2048 is obsolete today.**

**Next major achievement:** an organization independently evaluating the product in a controlled design-partner pilot — not another engineering feature milestone.

Blueprint detail: `docs/design/architecture.md` → *Architectural stance — modular, provider-independent, local-first*.

## 3. Seven Engines

1. Discovery · 2. Risk · 3. PQC · 4. Compatibility · 5. Migration · 6. Validation · 7. Policy  

Module mapping, interfaces, and data flows: **`docs/design/architecture.md`** (authoritative).

## 4. Mandatory agent workflow

Before coding:

1. Read this `SKILL.md`.  
2. Read **`docs/design/architecture.md`** and implement only within its components/interfaces.  
3. Read **`CONTRACTS.md`** for schemas, scoring, discovery detectors, orchestrator, RBAC, and HTTP — do not invent alternatives.  
4. For security-impacting work, read **`docs/design/threat-model.md`**.  
5. Check **`docs/design/roadmap.md`** for the active milestone’s acceptance criteria.  
6. Inspect existing modules; do not rewrite working behavior without cause.  
7. Write tests; never expose private keys; keep destructive paths opt-in.  
8. Update docs/contracts when behavior changes.  
9. Do not claim certification or unimplemented features.  

## 5. Maturity model (proposed — not NIST certification)

Levels 0–5: Unknown → Discovered → Assessed → Prepared → Hybrid → Migrated.  
Never equate maturity with guaranteed quantum security. Implementation: `engines/risk/maturity.ts`.

## 6. Product strategy

1. **Community** — discovery, assessment, PQC, planning, reporting  
2. **Enterprise** — dashboard, policy, orchestration, compliance evidence  
3. **Ecosystem** — SDKs, APIs, plugins, deployment templates  

## 7. Initial release

**v0.1.0 Foundation Release** — discover + assess + prepare migration safely.  
Acceptance criteria: `docs/design/roadmap.md` and `docs/milestones/MILESTONE-0.1.0.md`.  
Do not mark production-ready solely because MVP tests pass.

## 8. Evidence & security pointers

- Threat model: `docs/design/threat-model.md`  
- Evidence pack: `docs/security/security-evidence.md`  
- Standards: `docs/security/cryptographic-standards.md`  
- Independent review record: `docs/evidence/external/REVIEW.md`  
