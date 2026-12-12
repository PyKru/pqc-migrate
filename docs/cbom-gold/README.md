# CBOM gold-standard baseline (product infrastructure)

| Field | Value |
|---|---|
| Cycle | **CBOM-EX-016** (CRI-CBOM-ENGINE-EXCELLENCE-01) |
| Role | Freeze quality baseline + gold corpus **contract** as product infra |
| Domain SoT | Model B discovery inventory — **not** CycloneDX |
| Wire interop | `core/interop/cbom` (CycloneDX 1.6 + 1.7, schema pin 1.7.2) |
| Tip honesty land | **NOT APPROVED** |
| Independent tooling | **NE** |

## Why this exists

Strategic protect #3: the gold-standard benchmark is **part of the product**, not a one-off docs pack.  
CBOM-EX-001 froze M0/M1. **CBOM-EX-003** closed **L-PARTIAL-EXPECTATIONS** (7/7). **CBOM-EX-005** seeded certs+tls property-bag gold. **CBOM-EX-008** added ssh+tls-config. **CBOM-EX-010** added source-code+dependencies. **CBOM-EX-012** added apache-tls+kubernetes-tls. **CBOM-EX-014** added pkcs12+passive-network. **CBOM-EX-016** adds a **synthetic COLLECT-05 multi-slot** property-bag fixture (does not invent slots on living `real-discovery-cbom`) (public certBag; local telemetry only; no JWKS reopen; never private-key export) without tip-honesty APPROVED.

## Layout

| Path | Role |
|---|---|
| [`baseline.json`](./baseline.json) | Frozen tip SHA, pin, collectors, BENCH-04 living metrics + **7/7** expectations |
| [`capability-map.md`](./capability-map.md) | IMPLEMENTED_* classifications (Phase 0) |
| [`corpus-contract.md`](./corpus-contract.md) | What “gold” means; scoring paths; non-claims |
| [`identity-evidence-contract.md`](./identity-evidence-contract.md) | Identity + evidence coverage scoring rules |
| [`property-bag-contract.md`](./property-bag-contract.md) | Per-collector property-bag gold (EX-005 + EX-008 + EX-010 + EX-012 + EX-014 + EX-016) |
| [`fixtures/`](./fixtures/) | Slim Model B inventory seeds for property-bag scoring |
| [`expected/`](./expected/) | Required B→wire property bags |
| [`seed-manifest.json`](./seed-manifest.json) | Seed corpora pointers |
| Module | `bench/cbom-gold-baseline.ts` · `bench/cbom-property-bag-gold.ts` |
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
