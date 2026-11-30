# Phase 2 Threat Model (research intelligence)

## Assets

- Original research artifact bytes and digests.
- Provenance metadata and history.
- Structured claims, assessments, and technical scopes.

## Adversaries

- Malicious/malformed local fixtures (symlink, traversal, oversized, truncated, modified).
- Misleading headlines that overstate technical bodies.
- Cross-case evidence substitution.
- Attempts to elevate model-assisted extraction to human-reviewed fact.
- Silent scope broadening across parameter sets / operations.

## Out of scope for Phase 2 defenses

- Compromise of the entire store by a privileged writer (Phase 1 hash-chain limitation retained).
- Remote SSRF (remote adapters disabled).
- Organizational attacker targeting production crypto configs (Phase 2 cannot alter them).

## Mitigations

Allowlists, size/type bounds, symlink refusal, digest verify, cross-case isolation, explicit unknowns, immutable history + versioning, no organizational alerts from research pipeline.
