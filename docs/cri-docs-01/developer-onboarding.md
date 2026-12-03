# Developer onboarding

## Before you change crypto or claims

1. Read root [`SKILL.md`](../../SKILL.md) (agent/contributor instructions).  
2. Implement against [`../design/architecture.md`](../design/architecture.md) + [`../../CONTRACTS.md`](../../CONTRACTS.md).  
3. Read [`../../LIMITATIONS.md`](../../LIMITATIONS.md) and [`../external-holds/`](../external-holds/).  
4. Use the [documentation truth matrix](./documentation-truth-matrix.md) — **do not invent features**.  
5. Preserve hard-false locks on capability façades (planning ≠ execution ≠ cutover; provenance ≠ certification; apps CLI does not rewrite working CLI).

## Clone → first green

```bash
git clone <this-repo> && cd pqc-migrate
npm ci
npm run pqc -- --version
npm run boundaries          # tip: unexpectedViolations=[] · edges 580 / phase0 352
npx vitest run tests/unit/cri-transform/   # tip: 321 passed
npm test                    # tip: 1186 passed / 3 skipped / 196 files
```

Optional gates: `npm run test:gates`. SoftHSM may soft-skip locally unless installed.

## Where code lives

| Goal | Prefer |
|------|--------|
| Capability façade | `capabilities/<ri\|discovery\|pqc_migration\|assurance\|resilience_posture>/` |
| Shared labels | `shared/domain/` |
| Working CLI | `cli/pqc-migrate.ts` (not `apps/cli` rewrites) |
| Model B discovery / collectors | `discovery/` (+ `capabilities/discovery` leaves) |
| Estate assess / plan | `migration/` (+ PQM façade) |
| Assurance / CVR | `cvr/` (+ assurance façade) |
| CRI research model | `cri/` (+ RI façade) |
| Tests | `tests/unit`, `tests/integration`, `tests/gates` |
| Boundary enforcer | `scripts/cri-module-boundaries.ts` · `npm run boundaries` |

## Dual inventory (do not “fix” casually)

- **Model A** — estate discovery types under migration discovery  
- **Model B** — CBOM / discovery-engine inventory  

ADR [`0002-dual-inventory-sot`](../adr/0002-dual-inventory-sot.md): labeled in shared domain; **merge forbidden** without an explicit grant.

## Evidence side-effects

`npm test` / demos may rewrite files under `docs/evidence/**`. Restore before commit unless the change intentionally updates evidence:

```bash
git checkout -- docs/evidence/
```

## Docs you should update with behavior

Behavior change → update contracts/blueprint **and** truth matrix / affected `docs/cri-docs-01/` pages in the same change when the public claim surface moves.

## Out of scope without grants

CRI-00 disposition · BENCH holdout seal · A1/hybrid/agility **complete** · prod migrate authorization · package rename to `cri` · auto production cert replace (**FORBIDDEN**).
