# CRI-TRANSFORM-01-B01 — Module boundary contracts

## Intent

Establish **understandable and enforceable** architectural boundaries before large file movements (mandate Phase 1).

This batch:

1. Documents package ownership → CRI capability mapping.
2. Names shared-domain SoT candidates without creating `shared/domain/`.
3. Freezes known illegal import edges and package cycles.
4. Fails CI/unit tests if new unexpected edges or cycles appear.

## Non-goals (explicit)

- No empty target directory tree (`apps/`, `capabilities/`, `shared/domain/`, …).
- No README rewrite; no repository rename.
- No dual-inventory merge; no core↔migration inversion yet.
- No hold reopen (CRI-00, Phase 3, BENCH-03/04, prod crypto mutate, verdict rewrites, CVR weakening).

## Enforcement

| Artifact | Role |
|---|---|
| `scripts/cri-module-boundaries.ts` | Ownership table, SoT registry, ideal edges, allowlists, scanner |
| `tests/unit/cri-transform/module-boundaries.test.ts` | Vitest lock |
| `npm run boundaries` | CLI summary + assert |

## Acceptance mapped to Phase 1

| Criterion | How B01 satisfies |
|---|---|
| Every major module has documented responsibility | `PACKAGE_OWNERSHIP` + this doc / ledger |
| Cross-capability interfaces identified | allowlisted edges TX-DEP-001…006 + dependency-map |
| Shared domain concepts have explicit ownership | `SHARED_DOMAIN_SOT` (dual inventory named) |
| No undocumented circular dependency introduced | `KNOWN_PACKAGE_CYCLES` freeze |
| APIs/CLI remain compatible | no runtime behavior changes in B01 |
| Architecture decisions have concrete evidence | scanner output + baseline docs |

## Next authorized slice (after IR)

`TX-P2-001` — begin shared-domain foundation by extracting **one** non-inventory shared contract (likely research parameter types *or* evidence reference types) behind compatible re-exports — still no mass moves.
