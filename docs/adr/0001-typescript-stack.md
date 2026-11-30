# ADR 0001 — TypeScript platform stack for Foundation Release

## Status

Accepted (v0.1.0)

## Context

The skill recommends considering Rust/C++ for crypto cores and multiple languages for CLI/API. For the Foundation Release we need one verifiable codebase that ships CLI, HTTP API, dashboard, and tests quickly without inventing cryptography.

## Decision

- Implement the visibility and migration-planning layer in **TypeScript on Node 22+**.
- Use **`@noble/post-quantum`** for ML-KEM/ML-DSA and **Node OpenSSL** for classical primitives.
- Ship CLI via `tsx`, API/UI via **Next.js**, tests via **Vitest**.

## Consequences

- Positive: single type system, fast iteration, shared engine facades, strong testability.
- Trade-off: peak crypto performance may later move behind native/OpenSSL-OQS providers without changing engine interfaces.
- Provider abstraction (`core/providers`) keeps that migration path open.
