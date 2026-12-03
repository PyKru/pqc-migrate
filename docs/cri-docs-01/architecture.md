# Architecture (CRI-DOCS-01 guide)

This page is a **map** for humans. Normative engineering contracts remain:

| SoT | Role |
|-----|------|
| [`../design/architecture.md`](../design/architecture.md) | Technical blueprint |
| [`../../CONTRACTS.md`](../../CONTRACTS.md) | Normative IDL / schemas / facades |
| [`../cri-transformation/module-boundaries.md`](../cri-transformation/module-boundaries.md) | Package boundaries + capability mapping |
| [`../adr/0002-dual-inventory-sot.md`](../adr/0002-dual-inventory-sot.md) | Dual inventory Model A vs B — **not merged** |

## Capability façades

| Capability ID | Package | Surfaces (honest) |
|---|---|---|
| `CRI-RI` | `capabilities/ri` | Research/auth/hold scaffolding over `cri/` |
| `CRI-Discovery` | `capabilities/discovery` | Model B discovery leaves + certificates provenance bridge |
| `CRI-PQM` | `capabilities/pqc_migration` | Planning / assessment / estate / bind — **not** production cutover |
| `CRI-Assurance` | `capabilities/assurance` | Evidence broker, identity, exposure, research leaves over `cvr/` |
| `resilience_posture` | `capabilities/resilience_posture` | Maturity / risk-engine façade — **not** certification |

Hard-false helpers on tip evaluate **false** for planning→execution→cutover, assurance weaken/rewrite, and resilience certification/cutover/hold-reopen. See matrix §1.1 / §3.

## Operator CLI

| Surface | Path | Note |
|---------|------|------|
| Working SoT | `cli/pqc-migrate.ts` (`npm run pqc`) | Full command surface |
| Thin apps entry | `apps/cli/` | Discovers façades; **does not rewrite** working CLI |
| Satellites | `cli/cri-research.ts`, `cli/cvr-research.ts`, `cli/cvr-phase3.ts` | Catalogued from `apps/cli/operator-cli-routes.ts` |

## Shared domain

`shared/domain/{evidence,cryptography,assets,standards,policy}` holds shared labels and contracts (evidence provenance, parameter identity, inventory identity labels, risk posture, migration phase, …). Dual inventory remains labeled separately (ADR 0002).

## Collectors (Model B)

Present under `discovery/collectors/`: `certificates`, `source-code`, `dependencies`, `ssh`, `tls-endpoint` (authz-gated), `passive-network/` (synthetic offline). Cloud/infrastructure collectors are **not** implemented.

Certificates vertical (CRI-COLLECT-01): optional `sharedProvenance` overlay with `collectionSourceKind: filesystem_x509` distinct from `EvidenceProvenance.sourceKind: automated_harness`. Provenance **does not** imply certification; INV-CUST HMAC over verified bytes remains the CONFIRMED gate. Operator guide: [`../discovery/certificates-collect-01-operator.md`](../discovery/certificates-collect-01-operator.md).

## Diagrams

- [`diagrams/platform-hierarchy.md`](./diagrams/platform-hierarchy.md)  
- [`diagrams/capability-facades.md`](./diagrams/capability-facades.md)  
- [`diagrams/discovery-to-assurance.md`](./diagrams/discovery-to-assurance.md)  
- [`diagrams/certificates-provenance.md`](./diagrams/certificates-provenance.md)  

## Boundaries (tip `d5a04f9`)

`npm run boundaries` → cross-package edges **580** · Phase-0 frozen **352** · unexpected violations/cycles **0** · TX-DEP-006 `cvr→migration` **0**.
