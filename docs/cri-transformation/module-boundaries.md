# CRI-TRANSFORM-01-B01 — Module boundary contracts

## Intent

Establish **understandable and enforceable** architectural boundaries before large file movements (mandate Phase 1), then grow shared-domain contracts incrementally (Phase 2).

**B01** (historical):

1. Documents package ownership → CRI capability mapping.
2. Named shared-domain SoT candidates **before** creating `shared/domain/`.
3. Freezes known illegal import edges and package cycles.
4. Fails CI/unit tests if new unexpected edges or cycles appear.

**B02+** seed non-empty `shared/domain/**` contracts (evidence, then cryptography parameter-identity) without mass moves or inventory merge.

## Non-goals (explicit)

- No empty placeholder packages (B02 seeds **non-empty** `shared/domain/evidence/` contracts only).
- No full target tree (`apps/`, `capabilities/`, …) and no mass moves.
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

## B02 follow-on (shared domain seed)

`TX-P2-001` / `TX-B02-001` — evidence reference contract + assurance-boundary SoT under `shared/domain/evidence/`, with `core/interop/external/assurance-disclaimer.ts` as compatibility re-export. Inventory unification remains deferred.

## B03 follow-on (parameter identity)

`TX-B03-001` — `shared/domain/cryptography/parameter-identity.ts` + `cri/parameter-identity.ts` façade. Full research records stay in `cri/types.ts`. No Model A/B merge.

## Next authorized slice (after B03 IR)

Prefer dual-inventory **identity adapter labels** (explicit Model A vs B SoT pointers) *or* the next cryptography shared type — still no mass moves; do not merge Model A/B without an explicit grant.
