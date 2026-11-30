---
name: post-quantum-migration-framework
description: Build a production-oriented, globally deployable post-quantum cryptographic migration framework that protects existing RSA-based infrastructure, introduces quantum-resistant cryptographic mechanisms, and enables gradual backward-compatible migration without disrupting existing applications, certificates, APIs, or integrations.
---

# Global Post-Quantum Cryptographic Migration Framework

## 1. Project Mission

Build an open-source, enterprise-grade cryptographic migration framework that enables organizations worldwide to transition from RSA-dependent cryptographic infrastructure to post-quantum cryptography (PQC).

The framework must accomplish three primary objectives:

1. **Protect existing infrastructure:** Identify, inventory, assess, and protect existing RSA-based cryptographic systems, encrypted data, certificates, keys, applications, and integrations.
2. **Introduce post-quantum cryptography:** Integrate standardized cryptographic algorithms that do not depend on RSA's integer-factorization security assumption or traditional elliptic-curve discrete-logarithm assumptions.
3. **Enable gradual migration:** Allow organizations to adopt post-quantum cryptography incrementally without breaking existing applications, APIs, certificates, authentication systems, communication protocols, or enterprise integrations.

The project must be designed for global enterprise adoption, including financial institutions, healthcare organizations, governments, cloud providers, telecommunications companies, infrastructure operators, and software vendors.

## 2. Fundamental Security Principles

All implementation decisions must follow these principles:

- Never invent proprietary cryptographic algorithms.
- Use internationally recognized and standardized cryptographic algorithms.
- Preserve existing RSA infrastructure during migration.
- Never automatically replace or invalidate existing certificates.
- Never perform destructive cryptographic migrations.
- Maintain backward compatibility wherever technically possible.
- Make cryptographic implementations modular and replaceable.
- Require explicit authorization for key rotation, certificate replacement, and data re-encryption.
- Provide cryptographic agility so algorithms can be upgraded independently of applications.
- Make security decisions auditable and reproducible.

The framework must **not** claim that RSA-2048 has already been universally cracked. Describe RSA-2048 as **vulnerable to sufficiently capable quantum computers**, rather than presenting a hypothetical future capability as an established event.

## 3. Cryptographic Foundation

The framework prioritizes NIST-standardized post-quantum algorithms.

### 3.1 Key encapsulation (FIPS 203)

- ML-KEM-512
- ML-KEM-768 (default)
- ML-KEM-1024

Use ML-KEM for post-quantum key establishment. Do not use KEMs as direct replacements for RSA digital signatures.

### 3.2 Digital signatures (FIPS 204 / 205)

- ML-DSA-44, ML-DSA-65 (default), ML-DSA-87
- SLH-DSA evaluation support

### 3.3 Hybrid cryptography

Support hybrid configurations (RSA + ML-KEM, ECDH + ML-KEM, classical + ML-DSA) following established composition guidance. Do not assume concatenating two outputs is secure by itself.

### 3.4 Provider architecture

Applications interact with an abstraction layer supporting OpenSSL providers, PQC libraries, HSMs, cloud KMS, and future standards.

## 4. First-Version Deliverables (priority order)

1. **RSA Discovery Engine** — find existing RSA dependencies (read-only by default)
2. **PQC Cryptographic Engine** — integrate standardized PQC (noble / vetted providers)
3. **Compatibility Layer** — keep existing systems running
4. **Migration Engine** — migrate keys, certificates, and data safely (non-destructive, explicit auth)
5. **Enterprise Dashboard** — visibility and control without exposing private keys

## 5. Positioning

An open-source, enterprise-grade Post-Quantum Migration Framework that enables organizations to protect existing cryptographic infrastructure, adopt quantum-resistant cryptography, and transition from RSA without disrupting their existing technology ecosystems.

**Strategic decision:** this is a **migration platform**, not just a cryptography product.

## 14. Definition of Done

The project must not be considered production-ready merely because the cryptographic algorithms work.

Production readiness requires evidence that:

- Existing RSA infrastructure has been accurately inventoried.
- Legacy encrypted data remains recoverable.
- PQC operations use standardized algorithms.
- Cryptographic implementations are independently vetted.
- Hybrid operations follow established specifications.
- Existing applications can continue operating during migration.
- Certificate interoperability has been tested.
- API compatibility has been demonstrated.
- Migration operations are auditable.
- Rollback procedures have been tested.
- Private keys are adequately protected.
- Performance and scalability have been evaluated.
- Security documentation has been independently reviewed.

In-repo evidence lives under `docs/security-evidence.md`, `docs/performance.md`, `docs/certificate-interop.md`, and `npm run evidence`. Structured independent review attestation: `docs/evidence/external/REVIEW.md`.

## 15. Final Development Objective

Build a practical, modular, open-source framework that makes post-quantum cryptographic adoption achievable for organizations regardless of their size, industry, geography, or existing technology stack.

The framework must not require organizations to replace their entire infrastructure at once.

Instead, it must provide a controlled transition from classical cryptography to post-quantum cryptography, preserving operational continuity while progressively reducing exposure to quantum computing threats.

The ultimate objective is to make post-quantum readiness an achievable infrastructure upgrade rather than a disruptive infrastructure replacement.
