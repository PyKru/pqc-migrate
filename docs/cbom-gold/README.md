# CBOM gold-standard baseline (product infrastructure)

| Field | Value |
|---|---|
| Cycle | **CBOM-EX-003** (CRI-CBOM-ENGINE-EXCELLENCE-01) |
| Role | Freeze quality baseline + gold corpus **contract** as product infra |
| Domain SoT | Model B discovery inventory — **not** CycloneDX |
| Wire interop | `core/interop/cbom` (CycloneDX 1.6 + 1.7, schema pin 1.7.2) |
| Tip honesty land | **NOT APPROVED** |
| Independent tooling | **NE** |

## Why this exists

Strategic protect #3: the gold-standard benchmark is **part of the product**, not a one-off docs pack.  
CBOM-EX-001 froze M0/M1. **CBOM-EX-003** closes **L-PARTIAL-EXPECTATIONS** (7/7 fixture expectation bijection) and adds the identity/evidence coverage contract — without inventing unsupported precision claims.

## Layout

| Path | Role |
|---|---|
| [`baseline.json`](./baseline.json) | Frozen tip SHA, pin, collectors, BENCH-04 living metrics + **7/7** expectations |
| [`capability-map.md`](./capability-map.md) | IMPLEMENTED_* classifications (Phase 0) |
| [`corpus-contract.md`](./corpus-contract.md) | What “gold” means; scoring paths; non-claims |
| [`identity-evidence-contract.md`](./identity-evidence-contract.md) | Identity + evidence coverage scoring rules |
| [`seed-manifest.json`](./seed-manifest.json) | Seed corpora pointers (BENCH-04 + discovery-accuracy + identity contract) |
| Module | `bench/cbom-gold-baseline.ts` |
| Tests | `npm run test:cbom-gold` |

## Commands

```bash
npm run test:cbom-gold
npm run test:bench-04
```

## Related

- Living interop workloads: [`../bench-04/`](../bench-04/)
- Consumer matrix: [`../cbom-1.7-consumer-matrix.md`](../cbom-1.7-consumer-matrix.md)
- Interop guide: [`../cbom-interoperability.md`](../cbom-interoperability.md)
